"use client";
import React, { createContext, useContext, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@haive/ui/lib/utils";

interface Links {
  label: string;
  href: string;
  icon: React.ReactNode;
}

interface SidebarContextProps {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const SidebarContext = createContext<SidebarContextProps>({
  open: false,
  setOpen: () => {},
});

export function useSidebar() {
  return useContext(SidebarContext);
}

export function SidebarProvider({
  children,
  defaultOpen = false,
}: {
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <SidebarContext.Provider value={{ open, setOpen }}>
      {children}
    </SidebarContext.Provider>
  );
}

export function Sidebar({ children }: { children: React.ReactNode }) {
  return <div className="flex h-full">{children}</div>;
}

export function SidebarBody({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col h-full border-r bg-background overflow-hidden">
      {children}
    </div>
  );
}

export function DesktopSidebar({ children }: { children: React.ReactNode }) {
  const { open, setOpen } = useSidebar();

  return (
    <div
      className="hidden md:block h-full"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <div
        className={`transition-all duration-200 h-full ${
          open ? "w-64" : "w-20"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

export function MobileSidebar({ children }: { children: React.ReactNode }) {
  const { open, setOpen } = useSidebar();

  return (
    <>
      {open && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setOpen(false)}
        />
      )}
      <div
        className={`md:hidden fixed inset-y-0 left-0 z-50 w-64 bg-background transform transition-transform ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {children}
      </div>
    </>
  );
}

// Pre-calculate active state outside of component
function createNavLink(link: Links) {
  // Return a client component that uses hooks properly
  return function NavLinkComponent({ open }: { open: boolean }) {
    const pathname = usePathname();
    const isActive = pathname === link.href;

    return (
      <Link
        href={link.href}
        className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
          isActive
            ? "bg-accent text-accent-foreground"
            : "hover:bg-muted text-foreground"
        }`}
      >
        <span>{link.icon}</span>
        {open && <span className="truncate">{link.label}</span>}
      </Link>
    );
  };
}

export function SidebarNavigation({ links }: { links: Links[] }) {
  const { open } = useSidebar();

  return (
    <nav className="space-y-1 px-2">
      {links.map((link) => {
        const NavLink = createNavLink(link);
        return <NavLink key={link.href} open={open} />;
      })}
    </nav>
  );
}
