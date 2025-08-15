// components/chat/chat-navigation.tsx
"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createNewChat } from "@/app/actions/chat/actions";
import React from "react";
interface ChatNavigationProps {
  children: React.ReactNode;
  onNavigate: (content: string) => Promise<void>;
}

export function ChatNavigation({ children }: ChatNavigationProps) {
  const router = useRouter();

  const handleCreateChat = async (content: string) => {
    try {
      const newChat = await createNewChat(content, "");
      toast.success("Chat created successfully!");
      router.push(`/chat/${newChat.id}`);
    } catch (error) {
      toast.error("Failed to create chat");
    }
  };

  return (
    <div onClick={(e) => e.stopPropagation()}>
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child, { onSelect: handleCreateChat });
        }
        return child;
      })}
    </div>
  );
}
