// sidebar.tsx

import { getAuth } from "@/features/auth/queries/get-auth";
import { cn } from "@/lib/utils";
import { SidebarClient } from "./sidebar-client";


export const Sidebar = async () => {
  const { user } = await getAuth();

if (!user) {
  return (
    <div
      className={cn(
        "hidden md:block w-[--sidebar-width-icon]",
        "border-r bg-secondary/20"
      )}
    />
  );
}

  return <SidebarClient isAuthenticated={Boolean(user)} />;
};