"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { setCookieByKey } from "@/actions/cookies";
import {
  ActionState,
  fromErrorToActionState,
} from "@/components/form/utils/to-action-state";
import { getAuthOrRedirect } from "@/features/auth/queries/get-auth-or-redirect";
import { auth } from "@/lib/auth";
import { accountProfilePath, userEditProfilePath } from "@/paths";
import { getDb } from "@/prisma/db";

const updateProfileUserSchema = z.object({
  id: z.string().min(1, "User ID is required"),
  name: z.string().min(1, "Name is required").max(191),
  username: z
    .string()
    .max(191)
    .optional()
    .transform((val) => {
      const trimmed = val?.trim().toLowerCase();
      return trimmed ? trimmed : null;
    }),
  email: z.email("Invalid email address").max(191),
});

export const updateProfileUser = async (
  _actionState: ActionState,
  formData: FormData
) => {
  const { user } = await getAuthOrRedirect();

  try {
    const { id, ...data } = updateProfileUserSchema.parse({
      id: formData.get("id"),
      name: formData.get("name"),
      username: formData.get("username"),
      email: formData.get("email"),
    });

    // Ensure the submitted form ID matches the logged-in user
    if (id !== user.id) {
      throw new Error("Unauthorized profile update");
    }

    const db = await getDb();
    const roleDb = db.asServiceRole();

    await roleDb.orm.public.User.where((u) => u.id.eq(user.id)).updateFirst({
      ...data,
      updatedAt: new Date(),
    });

    // Refresh Better Auth session cookie cache with fresh DB row
    await auth.api.getSession({
      headers: await headers(),
      query: {
        disableCookieCache: true,
      },
    });
  } catch (error) {
    return fromErrorToActionState(error, formData);
  }

  revalidatePath(accountProfilePath());
  revalidatePath(userEditProfilePath());
  await setCookieByKey("toast", "Profile updated");
  redirect(accountProfilePath());
};


