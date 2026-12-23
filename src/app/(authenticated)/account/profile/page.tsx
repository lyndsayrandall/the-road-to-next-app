

import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Heading } from "@/components/heading";
import { Separator } from "@/components/ui/separator";
import { AccountTabs } from "@/features/account/components/account-tabs";
import { UserProfileForm } from "@/features/account/components/user-profile-form";
import { getCurrentUser } from "@/features/account/queries/get-user-account";
import { signInPath } from "@/paths";

const ProfileFormLoader = async () => {
  const user = await getCurrentUser();

  if (!user) {
    redirect(signInPath());
  }

  return <UserProfileForm
            key={`${user.id}-${user.updatedAt}-${user.name}-${user.username}-${user.email}`}
            user={user}
          />;
};

const ProfilePage = () => {
  return (
    <div className="flex-1 flex flex-col gap-y-8">
      <Heading
        title="Profile"
        description="All your profile information"
        tabs={<AccountTabs />}
      />
      <Separator />
      <Suspense fallback={<div>Loading profile...</div>}>
        <ProfileFormLoader />
      </Suspense>
      <Separator />
    </div>
  );
};

export default ProfilePage;
