"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@haive/ui"
import { Progress } from "@haive/ui"

type PerformanceMetricsChess = {
  totalMoves: number;
  averageMoveTime: string;
  material?: { white: number; black: number };
  positionEvaluation: string;
  gamePhase: string;
};

type PerformanceMetricsTrading = {
  totalTrades: number;
  averageTradeSize: string;
  topPerformer: string;
  worstPerformer: string;
  marketReturn: number | string;
  benchmarkReturn: number | string;
};

interface PerformancePanelProps {
  engineId: string;
  metrics: PerformanceMetricsChess | PerformanceMetricsTrading;
}

export function PerformancePanel({ engineId, metrics }: PerformancePanelProps) {
  const isChessEngine = engineId === "chess-engine";
  const isTradingEngine = engineId === "trading-sim";

  // Type guard functions
  const isChessMetrics = (metrics: any): metrics is PerformanceMetricsChess => {
    return "gamePhase" in metrics && "positionEvaluation" in metrics;
  };

  const isTradingMetrics = (
    metrics: any,
  ): metrics is PerformanceMetricsTrading => {
    return "totalTrades" in metrics && "marketReturn" in metrics;
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Performance Metrics</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isChessEngine && isChessMetrics(metrics) && (
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Total Moves</span>
              <span className="font-medium">{metrics.totalMoves}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Avg. Move Time</span>
              <span className="font-medium">{metrics.averageMoveTime}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Position Evaluation</span>
              <span
                className={`font-medium ${parseFloat(metrics.positionEvaluation) > 0 ? "text-green-600" : parseFloat(metrics.positionEvaluation) < 0 ? "text-red-600" : ""}`}
              >
                {metrics.positionEvaluation}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Game Phase</span>
              <span className="font-medium">{metrics.gamePhase}</span>
            </div>

            {metrics.material && (
              <div className="mt-4 pt-3 border-t">
                <div className="text-sm font-medium mb-2">Material Balance</div>
                <div className="flex justify-between items-center">
                  <div className="font-medium text-sm">
                    White: {metrics.material.white}
                  </div>
                  <div className="w-20 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500"
                      style={{
                        width: `${(metrics.material.white / (metrics.material.white + metrics.material.black)) * 100}%`,
                      }}
                    />
                  </div>
                  <div className="font-medium text-sm">
                    Black: {metrics.material.black}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {isTradingEngine && isTradingMetrics(metrics) && (
          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Total Trades</span>
              <span className="font-medium">{metrics.totalTrades}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Avg. Trade Size</span>
              <span className="font-medium">{metrics.averageTradeSize}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Top Performer</span>
              <span className="font-medium text-green-600">
                {metrics.topPerformer}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Worst Performer</span>
              <span className="font-medium text-red-600">
                {metrics.worstPerformer}
              </span>
            </div>

            <div className="mt-4 pt-3 border-t">
              <div className="text-sm font-medium mb-2">Returns</div>
              <div className="space-y-2">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Simulation</span>
                    <span
                      className={`font-medium ${parseFloat(metrics.marketReturn.toString()) > 0 ? "text-green-600" : "text-red-600"}`}
                    >
                      {typeof metrics.marketReturn === "number"
                        ? metrics.marketReturn.toFixed(1)
                        : metrics.marketReturn}
                      %
                    </span>
                  </div>
                  <Progress
                    value={Math.min(
                      100,
                      Math.abs(parseFloat(metrics.marketReturn.toString())) * 5,
                    )}
                    className="h-2"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Benchmark</span>
                    <span
                      className={`font-medium ${parseFloat(metrics.benchmarkReturn.toString()) > 0 ? "text-green-600" : "text-red-600"}`}
                    >
                      {typeof metrics.benchmarkReturn === "number"
                        ? metrics.benchmarkReturn.toFixed(1)
                        : metrics.benchmarkReturn}
                      %
                    </span>
                  </div>
                  <Progress
                    value={Math.min(
                      100,
                      Math.abs(parseFloat(metrics.benchmarkReturn.toString())) *
                        5,
                    )}
                    className="h-2"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
