"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@haive/ui"

interface ChessMove {
  turn: number;
  white: string;
  black: string;
}

interface SimulationStep {
  step: number;
  action: string;
  agent: string;
  result: string;
}

interface HistoryTabProps {
  engineId: string;
  moveHistory?: ChessMove[];
  stepHistory?: SimulationStep[];
}

export function HistoryTab({
  engineId,
  moveHistory,
  stepHistory,
}: HistoryTabProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Move History</CardTitle>
      </CardHeader>
      {engineId === "chess-engine" && moveHistory ? (
        <CardContent>
          <div className="overflow-auto max-h-60">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b">
                  <th className="text-left font-medium p-2 text-sm">Turn</th>
                  <th className="text-left font-medium p-2 text-sm">White</th>
                  <th className="text-left font-medium p-2 text-sm">Black</th>
                </tr>
              </thead>
              <tbody>
                {moveHistory.map((move: ChessMove) => (
                  <tr key={move.turn} className="border-b hover:bg-muted/50">
                    <td className="p-2 text-sm">{move.turn}</td>
                    <td className="p-2 text-sm font-mono">{move.white}</td>
                    <td className="p-2 text-sm font-mono">{move.black}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      ) : (
        <CardContent>
          <div className="overflow-auto max-h-60">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b">
                  <th className="text-left font-medium p-2 text-sm">Step</th>
                  <th className="text-left font-medium p-2 text-sm">Action</th>
                  <th className="text-left font-medium p-2 text-sm">Agent</th>
                  <th className="text-left font-medium p-2 text-sm">Result</th>
                </tr>
              </thead>
              <tbody>
                {stepHistory?.map((step: SimulationStep) => (
                  <tr key={step.step} className="border-b hover:bg-muted/50">
                    <td className="p-2 text-sm">{step.step}</td>
                    <td className="p-2 text-sm">{step.action}</td>
                    <td className="p-2 text-sm">{step.agent}</td>
                    <td className="p-2 text-sm">{step.result}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
