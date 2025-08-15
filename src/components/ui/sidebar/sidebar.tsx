"use client";

import React, { createContext, useContext, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface Links {
  label: string;
  href: string;
  icon: React.JSX.Element | React.ReactNode;
}

interface SidebarContextProps {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const SidebarContext = createContext<SidebarContextProps | null>(null);

export const useSidebar = () => {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
};

export const SidebarProvider = ({
  children,
  open,
  setOpen,
}: {
  children: React.ReactNode;
  open?: boolean;
  setOpen?: React.Dispatch<React.SetStateAction<boolean>>;
}) => {
  const [openState, setOpenState] = useState(false);

  return (
    <SidebarContext.Provider
      value={{
        open: open !== undefined ? open : openState,
        setOpen: setOpen || setOpenState,
      }}
    >
      {children}
    </SidebarContext.Provider>
  );
};

export const Sidebar = ({
  children,
  open,
  setOpen,
  animate = true,
}: {
  children: React.ReactNode;
  open?: boolean;
  setOpen?: React.Dispatch<React.SetStateAction<boolean>>;
  animate?: boolean;
}) => {
  return (
    <SidebarProvider open={open} setOpen={setOpen}>
      <div className="flex h-full">
        <DesktopSidebar animate={animate}>{children}</DesktopSidebar>
        <MobileSidebar>{children}</MobileSidebar>
      </div>
    </SidebarProvider>
  );
};

export const SidebarBody = (props: React.ComponentProps<typeof motion.div>) => {
  const { open } = useSidebar();
  return (
    <motion.div
      {...props}
      className={`flex h-full flex-grow flex-col overflow-y-auto border-r bg-background/80 backdrop-blur-md ${
        props.className || ""
      }`}
    >
      {props.children}
    </motion.div>
  );
};

export const DesktopSidebar = ({
  className,
  children,
  animate = true,
  ...props
}: {
  className?: string;
  children: React.ReactNode;
  animate?: boolean;
} & React.ComponentProps<typeof motion.div>) => {
  const { open, setOpen } = useSidebar();

  return (
    <div
      onMouseEnter={() => animate && setOpen(true)}
      onMouseLeave={() => animate && setOpen(false)}
      className={`hidden md:flex`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          {...props}
          className={className}
          animate={{
            width: open ? "280px" : "80px",
            transition: {
              duration: 0.2,
            },
          }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export const MobileSidebar = ({
  className,
  children,
  ...props
}: {
  className?: string;
  children: React.ReactNode;
} & React.ComponentProps<"div">) => {
  const { open, setOpen } = useSidebar();

  return (
    <>
      <div
        className={`fixed inset-0 z-20 bg-background/80 backdrop-blur-sm ${
          open ? "block" : "hidden"
        } md:hidden`}
        onClick={() => setOpen(false)}
      />
      <div
        className={`fixed inset-y-0 z-30 w-72 bg-background/80 backdrop-blur-md ${
          open ? "translate-x-0" : "-translate-x-full"
        } duration-200 ease-in-out md:hidden ${className || ""}`}
        {...props}
      >
        {children}
      </div>
    </>
  );
};

export const SidebarLink = ({
  link,
  className,
  ...props
}: {
  link: Links;
  className?: string;
} & React.ComponentProps<typeof Link>) => {
  const pathname = usePathname();
  const isActive = pathname === link.href;
  const { open } = useSidebar();

  return (
    <Link
      href={link.href}
      className={`group flex items-center gap-2 rounded-lg px-3 py-2.5 transition-colors hover:bg-accent ${
        isActive ? "bg-accent text-accent-foreground" : "text-muted-foreground"
      } ${className || ""}`}
      {...props}
    >
      <div className="flex min-h-[24px] min-w-[24px] items-center justify-center">
        {link.icon}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        {open && (
          <motion.span
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            className="transition-opacity"
          >
            {link.label}
          </motion.span>
        )}
      </AnimatePresence>
    </Link>
  );
};
