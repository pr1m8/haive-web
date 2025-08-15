import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@haive/ui"
import { ScrollArea } from "@haive/ui"
import { Badge } from "@haive/ui"
import { Button } from "@haive/ui"
import { Input } from "@haive/ui"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@haive/ui"
import {
  IconBuildingStore,
  IconSearch,
  IconCode,
  IconChartBar,
  IconPlus,
  IconArrowUpRight,
  IconCoin,
  IconCurrencyDollar,
  IconTrophy,
  IconStarFilled,
  IconCopy,
  IconDeviceLaptop,
  IconWallet,
  IconRocket,
  IconBuildingBank,
  IconShoppingCart,
  IconExchange,
  IconUsers,
  IconDatabaseExport,
} from "@tabler/icons-react";

export default function MarketplacePage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Marketplace</h1>
      <p className="text-muted-foreground text-lg">
        Browse and discover AI agents and architectures
      </p>

      <div className="flex flex-wrap gap-4 mt-6">
        <button className="bg-primary text-primary-foreground px-4 py-2 rounded-md">
          All Agents
        </button>
        <button className="bg-muted text-muted-foreground px-4 py-2 rounded-md">
          Featured
        </button>
        <button className="bg-muted text-muted-foreground px-4 py-2 rounded-md">
          Top Rated
        </button>
        <button className="bg-muted text-muted-foreground px-4 py-2 rounded-md">
          Recently Added
        </button>
        <button className="bg-muted text-muted-foreground px-4 py-2 rounded-md">
          Templates
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
        <div className="bg-card rounded-lg border overflow-hidden">
          <div className="h-40 bg-muted flex items-center justify-center">
            <span className="text-5xl">🧠</span>
          </div>
          <div className="p-4">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-lg font-semibold">ReasonMaster Pro</h3>
              <span className="bg-primary/10 text-primary px-2 py-1 rounded text-xs">
                Top Rated
              </span>
            </div>
            <p className="text-muted-foreground text-sm mb-3">
              Advanced reasoning agent with exceptional performance on logic
              puzzles
            </p>
            <div className="flex justify-between items-center">
              <div className="text-sm">
                Created by <span className="font-medium">ai_researcher</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-amber-500">★</span>
                <span className="font-medium">4.9</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-lg border overflow-hidden">
          <div className="h-40 bg-muted flex items-center justify-center">
            <span className="text-5xl">🎮</span>
          </div>
          <div className="p-4">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-lg font-semibold">DiplomacyKing</h3>
              <span className="bg-blue-500/10 text-blue-500 px-2 py-1 rounded text-xs">
                Featured
              </span>
            </div>
            <p className="text-muted-foreground text-sm mb-3">
              Strategic negotiation agent optimized for diplomacy and coalition
              games
            </p>
            <div className="flex justify-between items-center">
              <div className="text-sm">
                Created by <span className="font-medium">game_theory</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-amber-500">★</span>
                <span className="font-medium">4.7</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-lg border overflow-hidden">
          <div className="h-40 bg-muted flex items-center justify-center">
            <span className="text-5xl">📚</span>
          </div>
          <div className="p-4">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-lg font-semibold">MemoryPro</h3>
              <span className="bg-green-500/10 text-green-500 px-2 py-1 rounded text-xs">
                New
              </span>
            </div>
            <p className="text-muted-foreground text-sm mb-3">
              Enhanced retrieval and memory agent with extended context windows
            </p>
            <div className="flex justify-between items-center">
              <div className="text-sm">
                Created by <span className="font-medium">neural_net</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-amber-500">★</span>
                <span className="font-medium">4.6</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
