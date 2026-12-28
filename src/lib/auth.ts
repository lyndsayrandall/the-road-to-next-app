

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
  hooks: {
    after: createAuthMiddleware(async (ctx) => {
      const headers = ctx.context.responseHeaders;
      if (!headers) return;

      const setCookies = headers.getSetCookie();
      if (!setCookies.length) return;

      headers.delete("set-cookie");
      for (const cookie of setCookies) {
        if (cookie.includes("session_token=") && !/;\s*Max-Age=0\b/i.test(cookie)) {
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
        type: 'string',
        required: false,
      },
      lastName: {
        type: 'string',
        required: false,
      },
    },
  },
  plugins: [nextCookies()],
});
