import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@haive/ui"

export function TeamsSection({ userId }: { userId: string }) {
  return (
    <Card className="bg-card/60 backdrop-blur-sm border-0 shadow-none">
      <CardHeader>
        <CardTitle>Teams</CardTitle>
        <CardDescription>Create and manage your teams</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">
          Team management functionality will be implemented soon.
        </p>
      </CardContent>
    </Card>
  );
}
