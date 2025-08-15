"use client";

import { create } from "zustand";

type UserMessageIdStore = {
  userMessageId: string | null;
  setUserMessageId: (id: string) => void;
  setUserMessageIdFromServer: (id: string) => void;
  clearUserMessageId: () => void;
};

export const useUserMessageId = create<UserMessageIdStore>((set) => ({
  userMessageId: null,
  setUserMessageId: (id) => set({ userMessageId: id }),
  setUserMessageIdFromServer: (id) => set({ userMessageId: id }),
  clearUserMessageId: () => set({ userMessageId: null }),
}));
