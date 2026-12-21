

import { db } from "@/prisma/db";

export async function getUserById(userId: string) {
  const roleDb = db.asServiceRole();

  return await roleDb.orm.public.User.select(
    "id",
    "name",
    "username",
    "email",
    "image",
  )
    .where((u) => u.id.eq(userId))
    .first();
}


export async function getUserByEmail(email: string) {
  const roleDb = db.asServiceRole();

  return await roleDb.orm.public.User.select(
    "id",
    "name",
    "username",
    "email",
    "image",
  )
  .where((u) =>
    u.email.eq(email.toLowerCase()),
  ).first();
}

export async function getUserByUsername(username: string) {
  const roleDb = db.asServiceRole();

  return await roleDb.orm.public.User.select(
    "id",
    "name",
    "username",
    "email",
    "image",
  )
  .where((u) =>
    u.username.eq(username.toLowerCase()),
  ).first();
}