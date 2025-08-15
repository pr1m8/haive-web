import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@haive/ui"
import { Button } from "@haive/ui"
import Link from "next/link";

export function TeamsList({ teams }: { teams: any[] }) {
  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Your Teams</h2>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {teams.map((team) => (
          <Card key={team.id}>
            <CardHeader>
              <CardTitle>{team.name}</CardTitle>
              {team.description && (
                <CardDescription>{team.description}</CardDescription>
              )}
            </CardHeader>
            <CardFooter>
              <Button variant="outline" asChild>
                <Link href={`/teams/${team.id}`}>View Team</Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
