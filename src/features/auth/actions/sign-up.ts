"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  ActionState,
  fromErrorToActionState,
  toActionState,
} from "@/components/form/utils/to-action-state";
import { auth } from "@/lib/auth";
import { ticketsPath } from "@/paths";
import { db } from "@/prisma/db";

const signUpSchema = z
  .object({
    firstName: z
      .string()
      .trim()
      .max(191)
      .optional()
      .or(z.literal("")),
    lastName: z
      .string()
      .trim()
      .max(191)
      .optional()
      .or(z.literal("")),
    username: z
      .string()
      .max(191)
      .refine((value) => !value.includes(" "), "Username cannot contain spaces")
      .optional()
      .or(z.literal("")),
    email: z
      .string()
      .min(1, { message: "Email is required" })
      .max(191)
      .pipe(z.email({ message: "Invalid email address" })),
    password: z
      .string()
      .min(8, { message: "Password must be at least 8 characters" })
      .max(191),
    confirmPassword: z.string().min(8).max(191),
  })
  .superRefine(({ firstName, lastName, password, confirmPassword }, ctx) => {
    if (!firstName && !lastName) {
      ctx.addIssue({
        code: "custom",
        message: "First name or last name is required",
        path: ["firstName"],
      });
    }

    if (password !== confirmPassword) {
      ctx.addIssue({
        code: "custom",
        message: "Passwords do not match",
        path: ["confirmPassword"],
      });
    }
  })
  .transform((data) => {
    const firstName = data.firstName || null;
    const lastName = data.lastName || null;

    return {
      ...data,
      firstName,
      lastName,
      name: [firstName, lastName].filter(Boolean).join(" "),
    };
  });


export const signUp = async (
  _actionState: ActionState,
  formData: FormData
) => {
  try {
    const { name, firstName, lastName, username, email, password } =
      signUpSchema.parse(Object.fromEntries(formData));

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedUsername = username?.trim().toLowerCase() || undefined;
    const roleDb = db.asServiceRole();

    const [existingEmail, existingUsername] = await Promise.all([
      roleDb.orm.public.User.where((u) => u.email.eq(normalizedEmail)).first(),
      normalizedUsername
        ? roleDb.orm.public.User.where((u) =>
            u.username.eq(normalizedUsername)
          ).first()
        : Promise.resolve(null),
    ]);

    const fieldErrors: Record<string, string[]> = {};

    if (existingEmail) {
      fieldErrors.email = ["Email is already in use"];
    }

    if (existingUsername) {
      fieldErrors.username = ["Username is already taken"];
    }

    if (Object.keys(fieldErrors).length > 0) {
      return toActionState("ERROR", "", formData, fieldErrors);
    }

    await auth.api.signUpEmail({
      headers: await headers(),
      body: {
        name: name.trim(),
        firstName: firstName ?? undefined,
        lastName: lastName ?? undefined,
        email: normalizedEmail,
        password,
        username: normalizedUsername,
      },
    });
  } catch (error) {
    if (error && typeof error === "object" && "body" in error) {
      const apiError = error as { body?: { message?: string } };
      if (apiError.body?.message) {
        return toActionState("ERROR", apiError.body.message, formData);
      }
    }

    return fromErrorToActionState(error, formData);
  }

  redirect(ticketsPath());
};


