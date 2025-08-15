"use client";

import { IconHome, IconUser, IconSettings } from "@tabler/icons-react";
import { SidebarBody, SidebarLink, Sidebar } from "@haive/ui"

export { Sidebar };

export function SidebarContent() {
  const links = [
    {
      label: "Dashboard",
      href: "/dashboard",
      icon: <IconHome className="w-5 h-5" />,
    },
    {
      label: "Profile",
      href: "/profile",
      icon: <IconUser className="w-5 h-5" />,
    },
    {
      label: "Settings",
      href: "/settings",
      icon: <IconSettings className="w-5 h-5" />,
    },
  ];

  return (
    <SidebarBody>
      <div className="flex flex-col gap-4">
        {links.map((link) => (
          <SidebarLink key={link.href} link={link} />
        ))}
      </div>
    </SidebarBody>
  );
}
