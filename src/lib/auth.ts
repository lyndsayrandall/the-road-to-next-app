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