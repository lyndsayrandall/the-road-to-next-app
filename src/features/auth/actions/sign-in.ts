

"use server";

import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import * as z from "zod";
import {
  ActionState,
  fromErrorToActionState,
  toActionState,
} from "@/components/form/utils/to-action-state";
import { auth } from "@/lib/auth";
import { ticketsPath } from "@/paths";

const signInSchema = z.object({
  email: z
    .string()
    .min(1, { message: "Email is required" })
    .max(191)
    .pipe(z.email({ message: "Invalid email address" })),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters" })
    .max(191),
});

export const signIn = async (_actionState: ActionState, formData: FormData) => {
  try {
    const { email, password } = signInSchema.parse(
      Object.fromEntries(formData)
    );

    await auth.api.signInEmail({
      headers: await headers(),
      body: {
        email,
        password,
      },
    });
  } catch (error) {
    if (error instanceof APIError) {
      return toActionState("ERROR", "Incorrect email or password", formData);
    }

    return fromErrorToActionState(error, formData);
  }

  redirect(ticketsPath());
};
