import {
  IconChartLine,
  IconX,
  IconPlayerPlay,
  IconArrowBackUp,
  IconArrowForwardUp,
  IconCopy,
  IconMessage,
  IconList,
  IconSparkles,
  IconClock,
  IconPencil,
  IconChevronDown,
  IconCircleCheckFilled,
  IconPlus,
  IconBrandVercel,
  IconTerminal2,
  IconLoader,
  IconLayoutSidebarLeftCollapse,
  IconEdit,
  IconPaperclip,
  IconArrowUp,
  IconPlayerStop,
  IconGlobe,
  IconLock
} from "@tabler/icons-react";
import React from "react";

export function LineChartIcon({ className }: { className?: string }) {
  return <IconChartLine className={className} />;
}

export function CrossIcon({ className }: { className?: string }) {
  return <IconX className={className} />;
}

export function PlayIcon({ className }: { className?: string }) {
  return <IconPlayerPlay className={className} />;
}

export function UndoIcon({ className }: { className?: string }) {
  return <IconArrowBackUp className={className} />;
}

export function RedoIcon({ className }: { className?: string }) {
  return <IconArrowForwardUp className={className} />;
}

export function CopyIcon({ className }: { className?: string }) {
  return <IconCopy className={className} />;
}

export function MessageIcon({ className }: { className?: string }) {
  return <IconMessage className={className} />;
}

export function LogsIcon({ className }: { className?: string }) {
  return <IconList className={className} />;
}

export function SparklesIcon({ className }: { className?: string }) {
  return <IconSparkles className={className} />;
}

export function ClockRewind({ className }: { className?: string }) {
  return <IconClock className={className} />;
}

export function PenIcon({ className }: { className?: string }) {
  return <IconPencil className={className} />;
}

export function ChevronDownIcon({ className }: { className?: string }) {
  return <IconChevronDown className={className} />;
}

export function CheckCircleFillIcon({ className }: { className?: string }) {
  return <IconCircleCheckFilled className={className} />;
}

// Add missing icons
export function PlusIcon({ className }: { className?: string }) {
  return <IconPlus className={className} />;
}

export function VercelIcon({ className, size }: { className?: string, size?: number }) {
  return <IconBrandVercel className={className} size={size} />;
}

export function TerminalWindowIcon({ className }: { className?: string }) {
  return <IconTerminal2 className={className} />;
}

export function CrossSmallIcon({ className }: { className?: string }) {
  return <IconX className={className} size={16} />;
}

export function LoaderIcon({ className }: { className?: string }) {
  return <IconLoader className={className} />;
}

export function SidebarLeftIcon({ className, size }: { className?: string, size?: number }) {
  return <IconLayoutSidebarLeftCollapse className={className} size={size} />;
}

export function PencilEditIcon({ className }: { className?: string }) {
  return <IconEdit className={className} />;
}

export function PaperclipIcon({ className, size }: { className?: string, size?: number }) {
  return <IconPaperclip className={className} size={size} />;
}

export function ArrowUpIcon({ className, size }: { className?: string, size?: number }) {
  return <IconArrowUp className={className} size={size} />;
}

export function StopIcon({ className, size }: { className?: string, size?: number }) {
  return <IconPlayerStop className={className} size={size} />;
}

export function GlobeIcon({ className }: { className?: string }) {
  return <IconGlobe className={className} />;
}

export function LockIcon({ className }: { className?: string }) {
  return <IconLock className={className} />;
}
