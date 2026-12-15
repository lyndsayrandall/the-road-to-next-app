import { prismaAdapter } from "@prisma/orm-better-auth";
import { betterAuth } from "better-auth";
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
  advanced: {
    cookies: {
      session_token: {
        attributes: {
          maxAge: undefined, // Omits Max-Age so the browser clears the cookie on exit
        },
      },
    },
  },
  user: {
    additionalFields: {
      username: {
        type: "string",
        required: false,
      },
    },
  },
  plugins: [nextCookies()],
});
