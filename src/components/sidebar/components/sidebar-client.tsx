"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";
import { signInPath, signUpPath } from "@/paths";
import { getActivePath } from "@/utils/get-active-path";
import { navItems } from "../constants";

export const SidebarClient = () => {
  const pathName = usePathname();
  const { setOpen } = useSidebar();

  const { activeIndex } = getActivePath(
    pathName,
    navItems.map((navItem) => navItem.href),
    [signInPath(), signUpPath()]
  );

  return (
    <Sidebar
      collapsible="icon"
      className="animate-sidebar-from-left pt-16"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((navItem, index) => {
                const isActive = activeIndex === index;

                return (
                  <div key={navItem.title}>
                    {navItem.separator && <SidebarSeparator className="my-2" />}
                    <SidebarMenuItem>
                      <SidebarMenuButton
                        render={<Link href={navItem.href} />}
                        isActive={isActive}
                        tooltip={navItem.title}
                        className={isActive ? "font-bold" : undefined}
                      >
                        {navItem.icon}
                        <span>{navItem.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  </div>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
};



