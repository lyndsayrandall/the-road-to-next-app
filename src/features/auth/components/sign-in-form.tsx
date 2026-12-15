

"use client";

import { useActionState, useEffect } from "react";
import { FieldError } from "@/components/form/field-error";
import { Form } from "@/components/form/form";
import { SubmitButton } from "@/components/form/submit-button";
import { EMPTY_ACTION_STATE } from "@/components/form/utils/to-action-state";
import { Input } from "@/components/ui/input";
import { signIn } from "../actions/sign-in";
import { clearWindowSessionMarker, markWindowSessionActive } from "../window-session";

const SignInForm = () => {
  const [actionState, action] = useActionState(signIn, EMPTY_ACTION_STATE);

  useEffect(() => {
  if (actionState.status === "ERROR") {
    clearWindowSessionMarker();
  }
  }, [actionState])

  return (
    <div onSubmitCapture={markWindowSessionActive}>
      <Form action={action} actionState={actionState}>
        <Input
          name="email"
          placeholder="Email"
          defaultValue={actionState.payload?.get("email") as string}
        />
        <FieldError actionState={actionState} name="email" />

        <Input
          type="password"
          name="password"
          placeholder="Password"
          defaultValue={actionState.payload?.get("password") as string}
        />
        <FieldError actionState={actionState} name="password" />

        <SubmitButton label="Sign In" />
      </Form>
    </div>
  );
};

export { SignInForm };
