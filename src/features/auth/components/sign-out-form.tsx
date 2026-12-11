"use client";

import { LucideLogOut } from "lucide-react";
import { useActionState } from "react";
import { Form } from "@/components/form/form";
import { SubmitButton } from "@/components/form/submit-button";
import { EMPTY_ACTION_STATE } from "@/components/form/utils/to-action-state";
import { signOut } from "../actions/sign-out";

const SignOutForm = () => {
  const [actionState, action] = useActionState(signOut, EMPTY_ACTION_STATE);

  return (
    <Form action={action} actionState={actionState}>
      <SubmitButton label="Sign Out" icon={<LucideLogOut />} />
    </Form>
  );
};

export { SignOutForm };