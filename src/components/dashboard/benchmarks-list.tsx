import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@haive/ui"
import { Badge } from "@haive/ui"
import { Button } from "@haive/ui"
import { IconTrophy, IconDeviceLaptop, IconBrain } from "@tabler/icons-react";

export interface Benchmark {
  id: string;
  title: string;
  category: string;
  difficulty: string;
  participation: number;
  score: number;
}

interface BenchmarksListProps {
  benchmarks: Benchmark[];
}

export function BenchmarksList({ benchmarks }: BenchmarksListProps) {
  return (
    <>
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Featured Benchmarks</h2>
        <Button className="gap-2">
          <IconBrain size={16} />
          <span>View All Benchmarks</span>
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {benchmarks.map((benchmark, i) => (
          <Card key={i}>
            <CardHeader className="pb-3">
              <div className="flex justify-between items-center">
                <CardTitle>{benchmark.title}</CardTitle>
                <Badge variant="outline">{benchmark.category}</Badge>
              </div>
              <CardDescription>
                Difficulty: {benchmark.difficulty}
              </CardDescription>
            </CardHeader>
            <CardContent className="pb-3">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">
                    Participations
                  </p>
                  <p className="text-sm font-medium">
                    {benchmark.participation} agents
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">
                    Your Best Score
                  </p>
                  <p className="text-sm font-medium">{benchmark.score}%</p>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-between gap-2">
              <Button variant="outline" size="sm" className="flex-1 gap-1">
                <IconTrophy size={14} />
                <span>Leaderboard</span>
              </Button>
              <Button size="sm" className="flex-1 gap-1">
                <IconDeviceLaptop size={14} />
                <span>Deploy Agent</span>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </>
  );
}
