"use client";

import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@haive/ui"
import { Button } from "@haive/ui"
import { IconChartBar } from "@tabler/icons-react";
import Link from "next/link";

export interface MarketPrediction {
  option: string;
  probability: number;
}

export interface MarketPanelProps {
  marketId?: string;
  predictions?: MarketPrediction[];
  hasMarket: boolean;
  liquidity?: number;
  volume?: number;
}

export function MarketPanel({
  marketId = "",
  predictions = [],
  hasMarket,
  liquidity = 0,
  volume = 0,
}: MarketPanelProps) {
  if (!hasMarket) return null;

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-md flex items-center gap-2">
            <IconChartBar size={18} />
            Prediction Market
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          {predictions.map((prediction, index) => (
            <div key={index} className="flex justify-between text-sm">
              <span>{prediction.option}</span>
              <span className="font-medium">
                {(prediction.probability * 100).toFixed(1)}%
              </span>
            </div>
          ))}
        </div>

        <div className="pt-2 border-t border-border">
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Current Liquidity</span>
            <span>${liquidity.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Volume</span>
            <span>${volume.toLocaleString()}</span>
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Link href={`/markets/${marketId}`} className="w-full">
          <Button variant="outline" size="sm" className="w-full">
            View Market
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
