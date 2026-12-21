"use client";

import { usePathname } from "next/navigation";
import { Suspense,
         useState } from "react";
import { cn } from "@/lib/utils";
import { signInPath,
         signUpPath } from "@/paths";
import { getActivePath } from "@/utils/get-active-path";
import { navItems } from "../constants";
import { SidebarItem } from "./sidebar-item";

const SidebarClient = () => {

 
  const pathName = usePathname();

  const { activeIndex } = getActivePath(
    pathName,
    navItems.map((navItem) => navItem.href),
    [signInPath(), signUpPath()]
  );
  const [isTransition, setTransition] = useState(false);
  const [isOpen, setOpen] = useState(false);

  const handleToggle = (open: boolean) => {
    setTransition(true);
    setOpen(open);
    setTimeout(() => setTransition(false), 200);
  };

  return (
    <nav
      className={cn(
        "animate-sidebar-from-left",
        "h-screen border-r pt-24",
        isTransition && "duration-200",
        isOpen ? "md:w-60 w-19.5" : "w-19.5"
      )}
      onMouseEnter={() => handleToggle(true)}
      onMouseLeave={() => handleToggle(false)}
    >
      <div className="px-3 py-2">
        <nav className="space-y-2">
          <Suspense
            fallback={navItems.map((navItem) => (
              <div
                key={navItem.title}
                className="h-9 w-full rounded-md bg-muted/40 animate-pulse"
              />
            ))}
          >
            {navItems.map((navItem, index) => (
              <SidebarItem
                key={navItem.title}
                isOpen={isOpen}
                isActive={activeIndex === index}
                navItem={navItem}
              />
            ))}
          </Suspense>
        </nav>
      </div>
    </nav>
  );
};

export { SidebarClient };

