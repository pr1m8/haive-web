import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@haive/ui"
import { Button } from "@haive/ui"
import {
  IconActivity,
  IconRobot,
  IconChartPie,
  IconCoin,
  IconTrophy,
} from "@tabler/icons-react";

export interface Activity {
  id?: number;
  type: "deployment" | "prediction" | "reward" | "ranking";
  icon?: React.ComponentType<{ size: number }>;
  description: string;
  timestamp: string;
}

interface ActivityFeedProps {
  activities: Activity[];
}

export function ActivityFeed({ activities }: ActivityFeedProps) {
  // Map activity types to icons and styles
  const getActivityIcon = (activity: Activity) => {
    switch (activity.type) {
      case "deployment":
        return activity.icon || IconRobot;
      case "prediction":
        return activity.icon || IconChartPie;
      case "reward":
        return activity.icon || IconCoin;
      case "ranking":
        return activity.icon || IconTrophy;
      default:
        return activity.icon || IconActivity;
    }
  };

  const getActivityColorClass = (type: string) => {
    switch (type) {
      case "deployment":
        return "bg-blue-100 text-blue-700";
      case "prediction":
        return "bg-purple-100 text-purple-700";
      case "reward":
        return "bg-amber-100 text-amber-700";
      case "ranking":
        return "bg-green-100 text-green-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <IconActivity size={20} />
          <span>Recent Activity</span>
        </CardTitle>
        <CardDescription>Your latest actions and updates</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map((activity, i) => {
            const ActivityIcon = getActivityIcon(activity);
            return (
              <div
                key={i}
                className="flex items-start gap-3 border-b pb-4 last:border-0 last:pb-0"
              >
                <div
                  className={`p-2 rounded-full ${getActivityColorClass(activity.type)}`}
                >
                  <ActivityIcon size={18} />
                </div>
                <div className="flex-1">
                  <p className="text-sm">{activity.description}</p>
                  <p className="text-xs text-muted-foreground">
                    {activity.timestamp}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
      <CardFooter>
        <Button variant="outline" size="sm" className="w-full">
          View All Activity
        </Button>
      </CardFooter>
    </Card>
  );
}
