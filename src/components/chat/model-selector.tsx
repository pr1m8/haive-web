"use client";

import { startTransition, useMemo, useOptimistic, useState } from "react";
import { saveModelId } from "@/app/(protected)/chat/actions";
import { Button } from "@haive/ui"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@haive/ui"
import { models, type Model } from "@/lib/ai/models";
import { cn } from "@haive/ui/lib/utils";

import { CheckCircleFillIcon, ChevronDownIcon } from "./icons";

export function ModelSelector({
  selectedModelId,
  className,
}: {
  selectedModelId: string;
} & React.ComponentProps<typeof Button>) {
  const [open, setOpen] = useState(false);
  const [optimisticModelId, setOptimisticModelId] =
    useOptimistic(selectedModelId);

  // Group models by provider using useMemo for performance optimization
  const modelsByProvider = useMemo(() => {
    return models.reduce(
      (acc: Record<string, Model[]>, model: Model) => {
        if (!acc[model.provider]) {
          acc[model.provider] = [];
        }
        acc[model.provider].push(model);
        return acc;
      },
      {} as Record<string, Model[]>,
    );
  }, []);

  const selectedModel = useMemo(
    () => models.find((model: Model) => model.id === optimisticModelId),
    [optimisticModelId],
  );

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        asChild
        className={cn(
          "w-fit data-[state=open]:bg-accent data-[state=open]:text-accent-foreground",
          className,
        )}
      >
        <Button variant="outline" className="md:px-2 md:h-[34px]">
          {selectedModel?.label}
          <ChevronDownIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-[300px]">
        {Object.entries(modelsByProvider).map(([provider, providerModels]) => (
          <div key={provider}>
            {/* Provider section header */}
            <div className="px-4 py-2 font-semibold text-accent-foreground">
              {provider.charAt(0).toUpperCase() + provider.slice(1)} Models
            </div>

            {(providerModels as Model[]).map((model: Model) => (
              <DropdownMenuItem
                key={model.id}
                onSelect={() => {
                  setOpen(false);
                  startTransition(() => {
                    setOptimisticModelId(model.id);
                    saveModelId(model.id);
                  });
                }}
                className="gap-4 group/item flex flex-row justify-between items-center"
                data-active={model.id === optimisticModelId}
              >
                <div className="flex flex-col gap-1 items-start">
                  {model.label}
                  {model.description && (
                    <div className="text-xs text-muted-foreground">
                      {model.description}
                    </div>
                  )}
                </div>
                <div className="text-foreground dark:text-foreground opacity-0 group-data-[active=true]/item:opacity-100">
                  <CheckCircleFillIcon />
                </div>
              </DropdownMenuItem>
            ))}
            <hr className="my-2 border-muted" />
          </div>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
