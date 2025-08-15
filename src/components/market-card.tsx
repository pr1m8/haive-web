"use client";

import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@haive/ui"
import { Badge } from "@haive/ui"
import { Button } from "@haive/ui"
import {
  IconCoin,
  IconArrowUpRight,
  IconClock,
  IconScale,
} from "@tabler/icons-react";

// Define the Market type
export interface MarketOutcome {
  id: string;
  name: string;
  probability: number;
  price: number;
}

export interface Market {
  id: string;
  question: string;
  category: string;
  volume: number;
  liquidity: number;
  endDate: Date;
  outcomes: MarketOutcome[];
  status: "pending" | "active" | "resolved" | "cancelled";
  simulationId: string;
  engineId: string;
  trending?: boolean;
  featured?: boolean;
  description?: string;
  resolveDate?: Date;
}

interface MarketCardProps {
  market: Market;
  compact?: boolean;
}

// Helper functions
const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

const formatProbability = (value: number): string => {
  return `${(value * 100).toFixed(1)}%`;
};

const formatDate = (date: Date): string => {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
};

export function MarketCard({ market, compact = false }: MarketCardProps) {
  const router = useRouter();

  // Sort outcomes by probability (highest first)
  const sortedOutcomes = [...market.outcomes].sort(
    (a, b) => b.probability - a.probability,
  );
  const highestProbOutcome = sortedOutcomes[0];

  const isPending = market.status === "pending";
  const isResolved = market.status === "resolved";
  const isCancelled = market.status === "cancelled";

  const handleClick = () => {
    router.push(`/markets/${market.id}`);
  };

  return (
    <Card
      className="hover:shadow-md transition-shadow cursor-pointer h-full flex flex-col"
      onClick={handleClick}
    >
      <CardHeader className="pb-2">
        <div className="flex gap-2 mb-1">
          <Badge
            variant={
              isPending
                ? "outline"
                : isResolved
                  ? "secondary"
                  : isCancelled
                    ? "destructive"
                    : "default"
            }
          >
            {isPending
              ? "Pending"
              : isResolved
                ? "Resolved"
                : isCancelled
                  ? "Cancelled"
                  : "Active"}
          </Badge>
          <Badge variant="outline">{market.category}</Badge>
          {market.trending && (
            <Badge variant="outline" className="bg-amber-500/10 text-amber-500">
              Trending
            </Badge>
          )}
        </div>
        <h3
          className={`font-semibold line-clamp-2 ${compact ? "text-base" : "text-lg"}`}
        >
          {market.question}
        </h3>
      </CardHeader>

      <CardContent className="pb-3 flex-grow">
        <div className="space-y-3">
          {!compact &&
            sortedOutcomes.slice(0, 2).map((outcome) => (
              <div key={outcome.id} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>{outcome.name}</span>
                  <span className="font-medium">
                    {formatProbability(outcome.probability)}
                  </span>
                </div>
                <div className="relative w-full h-1.5 bg-secondary rounded-full overflow-hidden">
                  <div
                    className={`absolute top-0 left-0 h-full ${outcome.name === "Yes" ? "bg-emerald-500" : "bg-rose-500"}`}
                    style={{ width: `${outcome.probability * 100}%` }}
                  />
                </div>
              </div>
            ))}

          {compact && (
            <div className="flex items-center justify-center py-1">
              <div
                className={`text-xl font-bold ${highestProbOutcome.name === "Yes" ? "text-emerald-500" : "text-rose-500"}`}
              >
                {formatProbability(highestProbOutcome.probability)}
              </div>
              <span className="mx-2 text-muted-foreground">→</span>
              <div className="text-xl font-medium">
                {highestProbOutcome.name}
              </div>
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter className="pt-0 text-xs text-muted-foreground flex justify-between">
        <div className="flex items-center gap-1">
          <IconCoin className="h-3.5 w-3.5" />
          <span>{formatCurrency(market.volume)}</span>
        </div>
        <div className="flex items-center gap-1">
          <IconScale className="h-3.5 w-3.5" />
          <span>{formatCurrency(market.liquidity)}</span>
        </div>
        <div className="flex items-center gap-1">
          <IconClock className="h-3.5 w-3.5" />
          <span>{formatDate(market.resolveDate || market.endDate)}</span>
        </div>
      </CardFooter>
    </Card>
  );
}
