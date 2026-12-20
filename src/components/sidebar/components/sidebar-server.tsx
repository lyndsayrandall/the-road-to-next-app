

import { getAuth } from "@/features/auth/queries/get-auth";
import { SidebarClient } from "./sidebar-client";

export const Sidebar = async () => {
  const { user } = await getAuth();

  if (!user) {
    return <div className="w-19.5 bg-secondary/20" />;
  }

  return <SidebarClient />;
};