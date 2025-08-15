"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@haive/ui"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@haive/ui"
import { Input } from "@haive/ui"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@haive/ui"
import { Button } from "@haive/ui"
import { Separator } from "@haive/ui"
import { Badge } from "@haive/ui"
import { ScrollArea, ScrollBar } from "@haive/ui"
import { Skeleton } from "@haive/ui"
import {
  IconSearch,
  IconFolders,
  IconCoin,
  IconPlus,
  IconChartBar,
  IconTrendingUp,
  IconStar,
} from "@tabler/icons-react";
import { MarketCard, Market } from "@/components/market-card";

// Mock function to fetch markets (replace with actual API call)
const getMarkets = async (): Promise<Market[]> => {
  // Simulating API call delay
  await new Promise((resolve) => setTimeout(resolve, 500));

  // Mock data for markets
  return [
    {
      id: "1",
      question:
        "Will Agent Athena outperform Agent Zeus in the next trading simulation?",
      category: "Trading",
      volume: 150000,
      liquidity: 75000,
      endDate: new Date(Date.now() + 86400000 * 5), // 5 days from now
      outcomes: [
        { id: "1a", name: "Yes", probability: 0.65, price: 0.65 },
        { id: "1b", name: "No", probability: 0.35, price: 0.35 },
      ],
      status: "active",
      simulationId: "sim123",
      engineId: "eng456",
      trending: true,
      featured: true,
      description:
        "This market predicts the performance comparison between two AI trading agents in a simulated environment.",
      resolveDate: new Date(Date.now() + 86400000 * 5),
    },
    {
      id: "2",
      question: "Will the new benchmark strategy exceed 15% annual returns?",
      category: "Performance",
      volume: 85000,
      liquidity: 42000,
      endDate: new Date(Date.now() + 86400000 * 10), // 10 days from now
      outcomes: [
        { id: "2a", name: "Yes", probability: 0.28, price: 0.28 },
        { id: "2b", name: "No", probability: 0.72, price: 0.72 },
      ],
      status: "active",
      simulationId: "sim789",
      engineId: "eng012",
      description:
        "This market predicts whether a newly developed benchmark strategy will achieve returns exceeding 15% annually.",
      resolveDate: new Date(Date.now() + 86400000 * 10),
    },
    {
      id: "3",
      question:
        "Will Agent Hermes achieve a Sharpe ratio greater than 2.0 in the high volatility test?",
      category: "Risk",
      volume: 210000,
      liquidity: 105000,
      endDate: new Date(Date.now() + 86400000 * 3), // 3 days from now
      outcomes: [
        { id: "3a", name: "Yes", probability: 0.42, price: 0.42 },
        { id: "3b", name: "No", probability: 0.58, price: 0.58 },
      ],
      status: "active",
      simulationId: "sim345",
      engineId: "eng678",
      trending: true,
      description:
        "This market predicts the risk-adjusted performance of Agent Hermes in a high volatility testing environment.",
      resolveDate: new Date(Date.now() + 86400000 * 3),
    },
    {
      id: "4",
      question:
        "Will the modified LSTM model identify at least 8 out of 10 market regime changes?",
      category: "ML Models",
      volume: 125000,
      liquidity: 62500,
      endDate: new Date(Date.now() + 86400000 * 7), // 7 days from now
      outcomes: [
        { id: "4a", name: "Yes", probability: 0.77, price: 0.77 },
        { id: "4b", name: "No", probability: 0.23, price: 0.23 },
      ],
      status: "active",
      simulationId: "sim901",
      engineId: "eng234",
      description:
        "This market predicts the accuracy of a modified LSTM model in identifying market regime changes.",
      resolveDate: new Date(Date.now() + 86400000 * 7),
    },
    {
      id: "5",
      question:
        "Will Agent Apollo execute more than 50 trades in the high-frequency simulation?",
      category: "Trading",
      volume: 95000,
      liquidity: 47500,
      endDate: new Date(Date.now() - 86400000 * 2), // 2 days ago (resolved)
      outcomes: [
        { id: "5a", name: "Yes", probability: 0.91, price: 0.91 },
        { id: "5b", name: "No", probability: 0.09, price: 0.09 },
      ],
      status: "resolved",
      simulationId: "sim567",
      engineId: "eng890",
      description:
        "This market predicted the trading frequency of Agent Apollo in a high-frequency trading simulation.",
      resolveDate: new Date(Date.now() - 86400000 * 2),
    },
    {
      id: "6",
      question:
        "Will the market neutral strategy maintain a beta of less than 0.15?",
      category: "Strategy",
      volume: 175000,
      liquidity: 87500,
      endDate: new Date(Date.now() + 86400000 * 12), // 12 days from now
      outcomes: [
        { id: "6a", name: "Yes", probability: 0.63, price: 0.63 },
        { id: "6b", name: "No", probability: 0.37, price: 0.37 },
      ],
      status: "pending",
      simulationId: "sim678",
      engineId: "eng901",
      description:
        "This market predicts whether a market neutral strategy will maintain low correlation with broader market movements.",
      resolveDate: new Date(Date.now() + 86400000 * 12),
    },
  ];
};

// Function to get simulations (to be connected to actual API)
const getSimulations = async () => {
  // Simulating API call delay
  await new Promise((resolve) => setTimeout(resolve, 700));

  return [
    { id: "sim123", name: "Athena vs Zeus Competition", status: "active" },
    { id: "sim789", name: "Annual Returns Benchmark Test", status: "active" },
    { id: "sim345", name: "High Volatility Risk Assessment", status: "active" },
    { id: "sim901", name: "LSTM Market Regime Detection", status: "active" },
    {
      id: "sim567",
      name: "Apollo High-Frequency Trading",
      status: "completed",
    },
    { id: "sim678", name: "Market Neutral Beta Analysis", status: "scheduled" },
  ];
};

export default function MarketsPage() {
  const [markets, setMarkets] = useState<Market[]>([]);
  const [simulations, setSimulations] = useState<any[]>([]);
  const [filteredMarkets, setFilteredMarkets] = useState<Market[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [activeTab, setActiveTab] = useState("all");
  const [simLoading, setSimLoading] = useState(true);

  // Fetch markets on initial load
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [marketsData, simulationsData] = await Promise.all([
          getMarkets(),
          getSimulations(),
        ]);

        setMarkets(marketsData);
        setFilteredMarkets(marketsData);
        setSimulations(simulationsData);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
        setSimLoading(false);
      }
    };

    fetchData();
  }, []);

  // Apply filters when they change
  useEffect(() => {
    let result = [...markets];

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (market) =>
          market.question.toLowerCase().includes(query) ||
          market.category.toLowerCase().includes(query),
      );
    }

    // Apply category filter
    if (categoryFilter !== "all") {
      result = result.filter((market) => market.category === categoryFilter);
    }

    // Apply status filter
    if (statusFilter !== "all") {
      result = result.filter((market) => market.status === statusFilter);
    }

    // Apply tab filter
    if (activeTab === "trending") {
      result = result.filter((market) => market.trending);
    } else if (activeTab === "featured") {
      result = result.filter((market) => market.featured);
    }

    setFilteredMarkets(result);
  }, [searchQuery, categoryFilter, statusFilter, activeTab, markets]);

  // Get unique categories for filter
  const categories = [
    "all",
    ...new Set(markets.map((market) => market.category)),
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Markets</h1>
      <p className="text-muted-foreground text-lg">
        Participate in prediction markets and earn rewards
      </p>

      <div className="mt-8">
        <h2 className="text-2xl font-bold mb-4">Active Markets</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-card rounded-lg border p-6">
            <div className="flex justify-between items-start mb-3">
              <h3 className="text-xl font-semibold">
                Will GPT-5 launch before 2025?
              </h3>
              <span className="bg-green-500/20 text-green-600 px-2 py-1 rounded text-xs">
                OPEN
              </span>
            </div>
            <p className="text-muted-foreground mb-4">
              Predict whether OpenAI will release GPT-5 before January 1, 2025
            </p>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="text-center p-3 border rounded-md">
                <div className="text-sm text-muted-foreground mb-1">Yes</div>
                <div className="font-medium text-xl">68%</div>
              </div>
              <div className="text-center p-3 border rounded-md">
                <div className="text-sm text-muted-foreground mb-1">No</div>
                <div className="font-medium text-xl">32%</div>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="bg-primary text-primary-foreground px-4 py-2 rounded-md flex-1">
                Predict Yes
              </button>
              <button className="bg-primary text-primary-foreground px-4 py-2 rounded-md flex-1">
                Predict No
              </button>
            </div>
          </div>

          <div className="bg-card rounded-lg border p-6">
            <div className="flex justify-between items-start mb-3">
              <h3 className="text-xl font-semibold">
                Will ReasonMaster beat Logic-GPT?
              </h3>
              <span className="bg-green-500/20 text-green-600 px-2 py-1 rounded text-xs">
                OPEN
              </span>
            </div>
            <p className="text-muted-foreground mb-4">
              Predict the winner of the upcoming Logic Reasoning challenge
            </p>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="text-center p-3 border rounded-md">
                <div className="text-sm text-muted-foreground mb-1">
                  ReasonMaster
                </div>
                <div className="font-medium text-xl">53%</div>
              </div>
              <div className="text-center p-3 border rounded-md">
                <div className="text-sm text-muted-foreground mb-1">
                  Logic-GPT
                </div>
                <div className="font-medium text-xl">47%</div>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="bg-primary text-primary-foreground px-4 py-2 rounded-md flex-1">
                Predict ReasonMaster
              </button>
              <button className="bg-primary text-primary-foreground px-4 py-2 rounded-md flex-1">
                Predict Logic-GPT
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-bold mb-4">Your Predictions</h2>
        <div className="bg-card rounded-lg border overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="px-4 py-3 text-left">Market</th>
                <th className="px-4 py-3 text-left">Your Prediction</th>
                <th className="px-4 py-3 text-left">Current Odds</th>
                <th className="px-4 py-3 text-left">Resolves</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="px-4 py-3 font-medium">
                  Will MemoryPro win Memory Marathon?
                </td>
                <td className="px-4 py-3">Yes (MemoryPro)</td>
                <td className="px-4 py-3">72%</td>
                <td className="px-4 py-3">June 30, 2024</td>
              </tr>
              <tr className="border-b">
                <td className="px-4 py-3 font-medium">
                  Will open-source LLMs surpass closed models in 2024?
                </td>
                <td className="px-4 py-3">No</td>
                <td className="px-4 py-3">32%</td>
                <td className="px-4 py-3">July 1, 2024</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
