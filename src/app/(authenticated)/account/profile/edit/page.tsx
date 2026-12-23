import { Suspense } from "react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Heading } from "@/components/heading";
import { Spinner } from "@/components/spinner";
import { Separator } from "@/components/ui/separator";
import { UserProfileForm } from "@/features/account/components/user-profile-form";
import { getAuthOrRedirect } from "@/features/auth/queries/get-auth-or-redirect";
import { accountProfilePath } from "@/paths";

const EditProfileContent = async () => {
  const { user } = await getAuthOrRedirect();

  return <UserProfileForm
            key={`${user.id}-${user.updatedAt}-${user.name}-${user.username}-${user.email}`}
            user={user}
            isEdit
          />;
};

const UserProfileEditPage = () => {
  return (
   <div className="flex flex-1 flex-col gap-y-8">
      <div className="flex flex-col gap-y-2">
        <Breadcrumbs
          breadcrumbs={[
            { title: "Profile", href: accountProfilePath() },
            { title: "Edit" },
          ]}
        />
        <Heading
          title="Edit Profile"
          description="Update your account information"
        />
      </div>
      <Separator />
      <Suspense fallback={<Spinner />}>
        <EditProfileContent />
      </Suspense>
    </div>
  );
};

export default UserProfileEditPage;
