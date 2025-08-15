"use client";

import Link from "next/link";
import { Button } from "@haive/ui"
import { Badge } from "@haive/ui"
import {
  IconBookmark,
  IconCoin,
  IconRefresh,
  IconChevronLeft,
} from "@tabler/icons-react";

interface InstanceHeaderProps {
  instance: {
    name: string;
    status: string;
    description: string;
    engineName: string;
    hasMarket?: boolean;
    marketId?: string;
  };
  engineId: string;
}

export function InstanceHeader({ instance, engineId }: InstanceHeaderProps) {
  return (
    <>
      {/* Back Link */}
      <div>
        <Button variant="ghost" className="gap-1 p-0" asChild>
          <Link href={`/simulations/${engineId}`}>
            <IconChevronLeft className="h-4 w-4" />
            <span>Back to {instance.engineName}</span>
          </Link>
        </Button>
      </div>

      {/* Page Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-bold tracking-tight">
              {instance.name}
            </h1>
            <Badge
              variant={instance.status === "running" ? "default" : "secondary"}
            >
              {instance.status}
            </Badge>
          </div>
          <p className="text-muted-foreground mt-1">{instance.description}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="gap-2">
            <IconBookmark size={16} />
            <span>Save</span>
          </Button>
          {instance.hasMarket && (
            <Button variant="outline" className="gap-2" asChild>
              <Link href={`/markets/${instance.marketId}`}>
                <IconCoin size={16} />
                <span>Bet</span>
              </Link>
            </Button>
          )}
          <Button className="gap-2">
            <IconRefresh size={16} />
            <span>Refresh</span>
          </Button>
        </div>
      </div>
    </>
  );
}
