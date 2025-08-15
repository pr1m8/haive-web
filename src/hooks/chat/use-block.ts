"use client";

import { create } from "zustand";
import { UIBlock } from "@/components/chat/block";

export const initialBlockData: UIBlock = {
  title: "untitled",
  documentId: "init",
  kind: "text",
  content: "",
  isVisible: false,
  status: "idle",
  boundingBox: {
    top: 0,
    left: 0,
    width: 0,
    height: 0,
  },
};

type BlockStore = {
  block: UIBlock;
  isVisible: boolean;
  setBlock: (updater: UIBlock | ((current: UIBlock) => UIBlock)) => void;
  showBlock: (boundingBox?: Partial<UIBlock["boundingBox"]>) => void;
  hideBlock: () => void;
  clearBlock: () => void;
};

export const useBlockSelector = create<BlockStore>((set) => ({
  block: initialBlockData,
  isVisible: false,
  setBlock: (updater) => {
    set((state) => {
      if (typeof updater === "function") {
        const updatedBlock = updater(state.block);
        return { block: updatedBlock, isVisible: updatedBlock.isVisible };
      }
      return { block: updater, isVisible: updater.isVisible };
    });
  },
  showBlock: (boundingBox) => {
    set((state) => ({
      block: {
        ...state.block,
        isVisible: true,
        boundingBox: {
          ...state.block.boundingBox,
          ...boundingBox,
        },
      },
      isVisible: true,
    }));
  },
  hideBlock: () => {
    set((state) => ({
      block: {
        ...state.block,
        isVisible: false,
      },
      isVisible: false,
    }));
  },
  clearBlock: () => {
    set(() => ({
      block: initialBlockData,
      isVisible: false,
    }));
  },
}));

export const useBlock = () => {
  const store = useBlockSelector();
  return {
    block: store.block,
    isVisible: store.isVisible,
    setBlock: store.setBlock,
    showBlock: store.showBlock,
    hideBlock: store.hideBlock,
    clearBlock: store.clearBlock,
  };
};
