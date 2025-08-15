import { Card, CardContent } from "@haive/ui"
import {
  IconArrowUpRight,
  IconRobot,
  IconTrophy,
  IconChartBar,
  IconUsers,
} from "@tabler/icons-react";

interface StatCardsProps {
  stats: Array<{
    icon: React.ReactNode;
    label: string;
    value: string | number;
  }>;
}

export function StatCards() {
  // Default stats if none provided
  const defaultStats = [
    {
      icon: <IconRobot size={20} strokeWidth={2} />,
      label: "Marketplace Agents",
      value: "128",
      color: "primary",
    },
    {
      icon: <IconTrophy size={20} strokeWidth={2} />,
      label: "Active Benchmarks",
      value: "24",
      color: "secondary",
    },
    {
      icon: <IconChartBar size={20} strokeWidth={2} />,
      label: "Open Markets",
      value: "56",
      color: "accent",
    },
    {
      icon: <IconUsers size={20} strokeWidth={2} />,
      label: "Active Users",
      value: "842",
      color: "primary",
    },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {defaultStats.map((stat, i) => {
        // Dynamic classes based on color
        const bgClass = `bg-${stat.color}/10`;
        const textClass = `text-${stat.color}`;
        
        return (
          <Card 
            key={i} 
            className="group relative overflow-hidden transition-all duration-300 hover:shadow-md border-border"
          >
            <div className={`absolute inset-x-0 top-0 h-0.5 bg-${stat.color}/70`}></div>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className={`rounded-lg ${bgClass} p-3 ${textClass} ring-1 ring-${stat.color}/20`}>
                  {stat.icon}
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                </div>
              </div>
              <IconArrowUpRight className={`absolute bottom-4 right-4 h-5 w-5 ${textClass} opacity-30 transition-all duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:opacity-100`} />
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
