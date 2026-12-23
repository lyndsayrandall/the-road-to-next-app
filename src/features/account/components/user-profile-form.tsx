"use client";

import { format } from "date-fns";
import { LucidePencil,
         LucideSaveCheck,
         LucideUser } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { useActionState } from "react";
import { EMPTY_ACTION_STATE } from "@/components/form/utils/to-action-state";
import { IconTooltipButton } from "@/components/icon-tooltip-button";
import { Avatar,
         AvatarFallback,
         AvatarImage } from "@/components/ui/avatar";
import {  Card,
          CardContent,
          CardFooter,
          CardHeader,
          CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { userEditProfilePath } from "@/paths";
import { updateProfileUser } from "../actions/update-profile-user";

type AuthUser = (typeof authClient.$Infer.Session)["user"];

type UserProfileFormProps = {
  user: AuthUser;
  isEdit?: boolean;
  editHref?: Route;
};

const UserProfileForm = ({
  user,
  isEdit = false,
  editHref = userEditProfilePath(),
}: UserProfileFormProps) => {
  const [actionState, action, isPending] = useActionState(
    updateProfileUser,
    EMPTY_ACTION_STATE
  );

  const readOnlyClassName = cn(
    "w-full min-w-0 overflow-x-auto whitespace-nowrap",
    "rounded-md border border-border px-3 py-2.5",
    "bg-muted/80 text-muted-foreground dark:bg-zinc-900/80 dark:text-zinc-400",
    "cursor-default focus:outline-none"
  );

  const editableClassName = cn(
    "w-full min-w-0",
    "rounded-md border border-input px-3 py-2.5",
    "bg-white text-foreground dark:bg-zinc-950 dark:text-zinc-100",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
  );

  const avatarInitial =
    user.name?.trim().charAt(0).toUpperCase() ||
    user.username?.trim().charAt(0).toUpperCase() ||
    "?";

  const createdAtFormatted = user.createdAt
    ? format(new Date(user.createdAt), "dd/MM/yyyy")
    : "None entered";

  const updatedAtFormatted = user.updatedAt
    ? format(new Date(user.updatedAt), "dd/MM/yyyy")
    : "None entered";

  const sideActionButton = isEdit ? (
    <IconTooltipButton
      type="submit"
      label="Save changes"
      side= "right"
      disabled={isPending}
    >
      <LucideSaveCheck className="h-4 w-4" />
    </IconTooltipButton>
  ) : editHref ? (
    <IconTooltipButton
      label="Edit profile"
      side="right"
      nativeButton={false}
      render={<Link prefetch={true} href={editHref} />}
    >
      <LucidePencil className="h-4 w-4" />
    </IconTooltipButton>
  ) : null;

  const content = (
    <div className="mx-auto flex w-full max-w-[60%] gap-x-1">
      <Card
        className={cn(
          "w-full py-8 transition-colors",
          isEdit &&
            "border-amber-200/80 bg-[#FAF7F0] text-stone-900" +
            "dark:border-amber-800/50 dark:bg-[#231f1a] dark:text-stone-100"
        )}
      >
        <CardHeader>
          <CardTitle className="flex items-center gap-x-2">
            <span>
              <LucideUser className="h-5 w-5" />
            </span>
            <span className="truncate italic text-purple-700">
              &ensp;{user.id}&emsp;
            </span>
          </CardTitle>
        </CardHeader>

        <CardContent className="flex flex-col gap-6 py-4 sm:flex-row sm:items-stretch">
          <div className="flex shrink-0 items-center justify-center">
            <Avatar className="size-36 border text-4xl font-semibold">
              {user.image && (
                <AvatarImage
                  src={user.image}
                  alt={user.name || "User avatar"}
                  className="object-cover"
                />
              )}
              <AvatarFallback>{avatarInitial}</AvatarFallback>
            </Avatar>
          </div>

          <div className="flex min-w-0 flex-1 flex-col justify-center gap-4">
            <div className="grid grid-cols-[90px_1fr] items-center gap-3">
              <Label htmlFor="id">Id</Label>
              <Input
                id="id"
                name="id"
                type="text"
                defaultValue={user.id}
                readOnly
                className={readOnlyClassName}
              />
            </div>

            <div className="grid grid-cols-[90px_1fr] items-center gap-3">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                name="name"
                type="text"
                defaultValue={user.name ?? ""}
                readOnly={!isEdit}
                className={isEdit ? editableClassName : readOnlyClassName}
              />
            </div>

            <div className="grid grid-cols-[90px_1fr] items-center gap-3">
              <Label htmlFor="username">User Name</Label>
              <Input
                id="username"
                name="username"
                type="text"
                defaultValue={
                  isEdit
                    ? (user.username ?? "")
                    : (user.username ?? "None entered")
                }
                readOnly={!isEdit}
                className={isEdit ? editableClassName : readOnlyClassName}
              />
            </div>

            <div className="grid grid-cols-[90px_1fr] items-center gap-3">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                defaultValue={
                  isEdit ? (user.email ?? "") : (user.email ?? "None entered")
                }
                readOnly={!isEdit}
                className={readOnlyClassName}
              />
            </div>

 <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
  <div className="grid grid-cols-[90px_1fr] items-center gap-3">
    <Label htmlFor="createdAt">Created</Label>
    <Input
      id="createdAt"
      name="createdAt"
      type="text"
      defaultValue={createdAtFormatted}
      readOnly
      className={readOnlyClassName}
    />
  </div>

  <div className="grid grid-cols-[90px_1fr] items-center gap-3">
    <Label htmlFor="updatedAt">Updated</Label>
    <Input
      id="updatedAt"
      name="updatedAt"
      type="text"
      defaultValue={updatedAtFormatted}
      readOnly
      className={readOnlyClassName}
    />
  </div>
  </div>
            </div>
          </CardContent>

          <CardFooter className="pt-2 text-sm text-muted-foreground" />
        </Card>

        <div className="flex flex-col gap-y-1">{sideActionButton}</div>
      </div>
    );

  if (isEdit) {
    return (
      <form key={user.updatedAt?.toString()} action={action}>
        {content}
      </form>
    );
  }

  return content;
};

export { UserProfileForm };


