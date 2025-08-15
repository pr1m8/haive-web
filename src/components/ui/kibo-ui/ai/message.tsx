import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@haive/ui/ui/avatar';
import type { ComponentProps, HTMLAttributes } from 'react';
import { cn } from '@haive/ui/lib/utils';

export type AIMessageProps = HTMLAttributes<HTMLDivElement> & {
  from: 'user' | 'assistant';
};

export const AIMessage = ({ className, from, ...props }: AIMessageProps) => (
  <div
    className={cn(
      'group flex w-full items-end justify-end gap-2 py-4',
      from === 'user' ? 'is-user' : 'is-assistant flex-row-reverse justify-end',
      '[&>div]:max-w-[80%]',
      className
    )}
    {...props}
  />
);

export type AIMessageContentProps = HTMLAttributes<HTMLDivElement>;

export const AIMessageContent = ({
  children,
  className,
  ...props
}: AIMessageContentProps) => (
  <div
    className={cn(
      'rounded-lg bg-muted p-3 text-sm [&>p]:mb-0 [&>p]:last:mb-0',
      className
    )}
    {...props}
  >
    {children}
  </div>
);

export type AIMessageAvatarProps = ComponentProps<typeof Avatar> & {
  src?: string;
  name?: string;
};

export const AIMessageAvatar = ({
  src,
  name,
  className,
  ...props
}: AIMessageAvatarProps) => (
  <Avatar className={cn('size-8', className)} {...props}>
    <AvatarImage src={src} />
    <AvatarFallback className="text-xs">
      {name ? name.charAt(0).toUpperCase() : 'AI'}
    </AvatarFallback>
  </Avatar>
);