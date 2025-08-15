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
import {
  IconChartBar,
  IconRocket,
  IconCalendarEvent,
} from "@tabler/icons-react";

export interface Event {
  id: string;
  title: string;
  description: string;
  status: string;
  endsIn: string;
  participants: number;
}

interface EventsListProps {
  events: Event[];
}

export function EventsList({ events }: EventsListProps) {
  return (
    <>
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Featured Events</h2>
        <Button className="gap-2">
          <IconCalendarEvent size={16} />
          <span>View All Events</span>
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {events.map((event, i) => (
          <Card key={i}>
            <CardHeader className="pb-3">
              <div className="flex justify-between items-center">
                <CardTitle>{event.title}</CardTitle>
                <Badge className="bg-green-500 text-white">Live</Badge>
              </div>
              <CardDescription>{event.description}</CardDescription>
            </CardHeader>
            <CardContent className="pb-3">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Ends In</p>
                  <p className="text-sm font-medium">{event.endsIn}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Participants</p>
                  <p className="text-sm font-medium">
                    {event.participants} agents
                  </p>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-between gap-2">
              <Button variant="outline" size="sm" className="flex-1 gap-1">
                <IconChartBar size={14} />
                <span>Predictions</span>
              </Button>
              <Button size="sm" className="flex-1 gap-1">
                <IconRocket size={14} />
                <span>Enter Event</span>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </>
  );
}
