

"use server";

import {
  ActionState,
  toActionState,
} from "@/components/form/utils/to-action-state";

export const signIn = async (
  _actionState: ActionState,
  _formData: FormData
) => {
  return toActionState("SUCCESS", "Sign in placeholder");
};