"use client";

import { useActionState } from "react";
import { FieldError } from "@/components/form/field-error";
import { useActionFeedback } from "@/components/form/hooks/use-action-feedback";
import { SubmitButton } from "@/components/form/submit-button";
import { EMPTY_ACTION_STATE } from "@/components/form/utils/to-action-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { upsertTicket } from "../actions/upsert-ticket";
import { Ticket } from "../types";




type TicketUpsertFormProps ={
    ticket?: Ticket;
}

const TicketUpsertForm = ({ ticket }: TicketUpsertFormProps) => {

  const[actionState,action] = useActionState(
    upsertTicket.bind(null, ticket?.id),
    EMPTY_ACTION_STATE
  )
  useActionFeedback(actionState, {
    onSuccess: ({ actionState }) => {
      console.log(actionState.message);
      // TODO optionally handle success
    },
    onError: ({ actionState }) => {
      console.log(actionState.message);
      // TODO optionally handle error
    },
  });


  return (
    <form
      action={action}
      className="flex flex-col gap-y-2"
    >
      {ticket &&
      <><Label htmlFor="id">Ticket Id</Label>
      <Input name="id" defaultValue={ticket.id} readOnly={true} /></>}

      <Label htmlFor="title">Title</Label>
      <Input id="title" name="title" type="text"
             defaultValue={
              (ticket?.title ?? actionState.payload?.get("title") as string) } />
      <FieldError actionState={actionState} name="title" />

      <Label htmlFor="content">Content</Label>
      <Textarea id="content" name="content" 
            defaultValue={
              (ticket?.content ?? actionState.payload?.get("content") as string ) } />
      <FieldError actionState={actionState} name="content" />

      {ticket &&
      <>
      <Label htmlFor="id">Status </Label>
      <Input name="status" defaultValue={ticket.status} readOnly ={true}/></>}

      <SubmitButton label={ticket ? "Edit" : "Create"} />
      
    </form>
  );
};

export { TicketUpsertForm };