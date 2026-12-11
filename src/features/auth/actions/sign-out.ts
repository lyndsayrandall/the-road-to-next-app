

"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { signInPath } from "@/paths";

export const signOut = async () => {
  await auth.api.signOut({
    headers: await headers(),
  });

  redirect(signInPath());
};