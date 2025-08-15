'use client';

import { Loader2Icon, SendIcon, SquareIcon, XIcon } from 'lucide-react';
import type {
  ComponentProps,
  HTMLAttributes,
  KeyboardEventHandler,
} from 'react';
import { Children, useCallback, useEffect, useRef } from 'react';
import { Button } from '@haive/ui/ui/button';
import { Textarea } from '@haive/ui/ui/textarea';
import { cn } from '@haive/ui/lib/utils';

type UseAutoResizeTextareaProps = {
  minHeight: number;
  maxHeight?: number;
};

const useAutoResizeTextarea = ({
  minHeight,
  maxHeight,
}: UseAutoResizeTextareaProps) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const adjustHeight = useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.style.height = `${minHeight}px`;
    const scrollHeight = textarea.scrollHeight;

    if (maxHeight && scrollHeight > maxHeight) {
      textarea.style.height = `${maxHeight}px`;
      textarea.style.overflowY = 'auto';
    } else {
      textarea.style.height = `${scrollHeight}px`;
      textarea.style.overflowY = 'hidden';
    }
  }, [minHeight, maxHeight]);

  useEffect(() => {
    adjustHeight();
  }, [adjustHeight]);

  return { textareaRef, adjustHeight };
};

export type AIInputProps = HTMLAttributes<HTMLDivElement>;

export const AIInput = ({ className, children, ...props }: AIInputProps) => {
  const hasSubmit = Children.toArray(children).some(
    (child: any) => child?.type === AIInputSubmit
  );

  return (
    <div
      className={cn(
        'relative flex w-full items-end gap-2 rounded-lg border bg-background p-2',
        hasSubmit && 'pr-12',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

export type AIInputTextareaProps = ComponentProps<typeof Textarea> & {
  minHeight?: number;
  maxHeight?: number;
};

export const AIInputTextarea = ({
  className,
  minHeight = 44,
  maxHeight = 120,
  onInput,
  onKeyDown,
  ...props
}: AIInputTextareaProps) => {
  const { textareaRef, adjustHeight } = useAutoResizeTextarea({
    minHeight,
    maxHeight,
  });

  const handleInput = useCallback(
    (event: React.FormEvent<HTMLTextAreaElement>) => {
      adjustHeight();
      onInput?.(event);
    },
    [adjustHeight, onInput]
  );

  const handleKeyDown: KeyboardEventHandler<HTMLTextAreaElement> = useCallback(
    (event) => {
      if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        // Submit logic would go here
      }
      onKeyDown?.(event);
    },
    [onKeyDown]
  );

  return (
    <Textarea
      ref={textareaRef}
      className={cn(
        'min-h-0 resize-none border-0 bg-transparent p-2 shadow-none focus-visible:ring-0',
        className
      )}
      onInput={handleInput}
      onKeyDown={handleKeyDown}
      rows={1}
      {...props}
    />
  );
};

export type AIInputSubmitProps = ComponentProps<typeof Button>;

export const AIInputSubmit = ({
  className,
  size = 'icon',
  variant = 'ghost',
  children,
  ...props
}: AIInputSubmitProps) => (
  <Button
    className={cn(
      'absolute bottom-2 right-2 size-8 rounded-md',
      className
    )}
    size={size}
    type="submit"
    variant={variant}
    {...props}
  >
    {children ?? <SendIcon className="size-4" />}
  </Button>
);