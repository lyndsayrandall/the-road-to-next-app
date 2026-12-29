/**
 * Better Auth server configuration with Prisma 8 Supabase adapter, session-only
 * cookie stripping, inactivity timeout, and custom user profile/role fields.
 *
 * @remarks
 * - Executes adapter queries through `db.asServiceRole()` so Better Auth bypasses
 *   Supabase RLS during sign-up, sign-in, and session verification.
 * - Strips `Max-Age` and `Expires` from `session_token` cookies in an `after`
 *   middleware hook so cookies remain session-only (cleared on browser close)
 *   while enforcing a 1-hour database inactivity window (`expiresIn: 3600`).
 * - Configures `firstName`, `lastName`, `username`, and `role` (`input: false`
 *   to prevent client-side privilege escalation), and syncs `name` automatically
 *   on user creation and update via `databaseHooks`.
 *
 * - **Author:** Mark Randall
 * - **Created at:** 29/12/2026 08:56
 * - **Updated at:** 29/12/2026 08:59
 * - **Version:** 1.1.0
 *
 * @module
 */

import { prismaAdapter } from "@prisma/orm-better-auth";
import { betterAuth } from "better-auth";
import { createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { contract, db } from "@/prisma/db";

type PrismaClientLike = Parameters<typeof prismaAdapter>[0];

const serviceRole = db.asServiceRole();

const authPrismaClient = {
  contract,
  orm: serviceRole.orm,
  transaction: serviceRole.transaction.bind(serviceRole),
} as unknown as PrismaClientLike;

/**
 * Builds a normalized full display name from `firstName` and `lastName`,
 * falling back to the provided `fallbackName` when neither is supplied.
 */
function buildDisplayName(
  firstName: unknown,
  lastName: unknown,
  fallbackName?: unknown,
): string | undefined {
  const parts = [firstName, lastName]
    .filter((v): v is string => typeof v === "string" && v.trim().length > 0)
    .map((v) => v.trim());

  if (parts.length > 0) {
    return parts.join(" ");
  }

  return typeof fallbackName === "string" && fallbackName.trim().length > 0
    ? fallbackName.trim()
    : undefined;
}

export const auth = betterAuth({
  database: prismaAdapter(authPrismaClient, {
    transaction: false,
  }),
  emailAndPassword: {
    enabled: true,
  },
  session: {
    expiresIn: 60 * 60, // 1 hour (3600s) inactivity limit in Supabase
    updateAge: 60 * 5, // Push expiresAt out by another hour every 5 minutes of activity
    deferSessionRefresh: true, // Lets the client trigger POST refreshes instead of read-only GETs
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const fullName = buildDisplayName(
            user.firstName,
            user.lastName,
            user.name,
          );
          return {
            data: {
              ...user,
              ...(fullName ? { name: fullName } : {}),
            },
          };
        },
      },
      update: {
        before: async (user) => {
          if ("firstName" in user || "lastName" in user) {
            const fullName = buildDisplayName(
              user.firstName,
              user.lastName,
              user.name,
            );
            return {
              data: {
                ...user,
                ...(fullName ? { name: fullName } : {}),
              },
            };
          }
          return { data: user };
        },
      },
    },
  },
  hooks: {
    after: createAuthMiddleware(async (ctx) => {
      const headers = ctx.context.responseHeaders;
      if (!headers) return;

      const setCookies = headers.getSetCookie();
      if (!setCookies.length) return;

      headers.delete("set-cookie");
      for (const cookie of setCookies) {
        if (
          cookie.includes("session_token=") &&
          !/;\s*Max-Age=0\b/i.test(cookie)
        ) {
          const stripped = cookie
            .replace(/;\s*Max-Age=[^;]*/gi, "")
            .replace(/;\s*Expires=[^;]*/gi, "");
          headers.append("set-cookie", stripped);
        } else {
          headers.append("set-cookie", cookie);
        }
      }
    }),
  },
  user: {
    additionalFields: {
      username: {
        type: "string",
        required: false,
      },
      firstName: {
        type: "string",
        required: false,
      },
      lastName: {
        type: "string",
        required: false,
      },
      role: {
        type: ["USER", "ADMIN", "SUPER_ADMIN"],
        required: false,
        defaultValue: "USER",
        input: false, // Prevents clients from self-assigning ADMIN/SUPER_ADMIN on sign-up
      },
    },
  },
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
export type AuthUser = typeof auth.$Infer.Session.user;
