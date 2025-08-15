'use client';

import { ChevronDownIcon, ChevronRightIcon } from 'lucide-react';
import type { HTMLAttributes, ReactNode } from 'react';
import { createContext, useContext, useState } from 'react';
import { Button } from '@haive/ui/ui/button';
import { cn } from '@haive/ui/lib/utils';

type AIReasoningContextType = {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  toggle: () => void;
};

const AIReasoningContext = createContext<AIReasoningContextType | null>(null);

const useAIReasoning = () => {
  const context = useContext(AIReasoningContext);

  if (!context) {
    throw new Error('AIReasoning components must be used within AIReasoning');
  }

  return context;
};

export type AIReasoningProps = HTMLAttributes<HTMLDivElement> & {
  defaultOpen?: boolean;
};

export const AIReasoning = ({
  defaultOpen = false,
  className,
  children,
  ...props
}: AIReasoningProps) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  const toggle = () => setIsOpen(!isOpen);

  const contextValue: AIReasoningContextType = {
    isOpen,
    setIsOpen,
    toggle,
  };

  return (
    <AIReasoningContext.Provider value={contextValue}>
      <div
        className={cn(
          'w-full rounded-lg border border-border/50 bg-muted/30',
          className
        )}
        {...props}
      >
        {children}
      </div>
    </AIReasoningContext.Provider>
  );
};

export type AIReasoningTriggerProps = HTMLAttributes<HTMLButtonElement> & {
  children?: ReactNode;
};

export const AIReasoningTrigger = ({
  className,
  children,
  ...props
}: AIReasoningTriggerProps) => {
  const { isOpen, toggle } = useAIReasoning();

  return (
    <Button
      className={cn(
        'w-full justify-between text-left font-normal',
        'h-auto p-3 rounded-none border-0 bg-transparent',
        'hover:bg-muted/50 focus:bg-muted/50',
        className
      )}
      onClick={toggle}
      variant="ghost"
      {...props}
    >
      <span className="flex items-center gap-2">
        {isOpen ? (
          <ChevronDownIcon className="h-4 w-4" />
        ) : (
          <ChevronRightIcon className="h-4 w-4" />
        )}
        {children || 'Reasoning'}
      </span>
    </Button>
  );
};

export type AIReasoningContentProps = HTMLAttributes<HTMLDivElement>;

export const AIReasoningContent = ({
  className,
  children,
  ...props
}: AIReasoningContentProps) => {
  const { isOpen } = useAIReasoning();

  if (!isOpen) return null;

  return (
    <div
      className={cn(
        'border-t border-border/50 p-3 text-sm text-muted-foreground',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};