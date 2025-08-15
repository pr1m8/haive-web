"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@haive/ui"
import { Button } from "@haive/ui"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@haive/ui"
import { Avatar, AvatarFallback, AvatarImage } from "@haive/ui"
import { Separator } from "@haive/ui"
import { Badge } from "@haive/ui"
import { Slider } from "@haive/ui"
import { Input } from "@haive/ui"
import { Market, MarketOutcome } from "@/components/market-card";
import {
  IconChartLine,
  IconCoin,
  IconInfoCircle,
  IconShare,
  IconUserCircle,
  IconArrowBack,
  IconChartBar,
  IconTrendingUp,
  IconClock,
  IconScale,
} from "@tabler/icons-react";

// Helper functions
const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

const formatProbability = (value: number): string => {
  return `${(value * 100).toFixed(1)}%`;
};

const formatDate = (date: Date): string => {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "numeric",
  }).format(date);
};

// Mock function to get market data
const getMarketById = async (id: string): Promise<Market | null> => {
  // This would be replaced with an actual API call
  await new Promise((resolve) => setTimeout(resolve, 500));

  const mockMarkets = [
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
      status: "active" as const,
      simulationId: "sim123",
      engineId: "eng456",
      trending: true,
      featured: true,
      description:
        "This market predicts whether Agent Athena will achieve higher returns than Agent Zeus in their head-to-head trading simulation. The simulation will run on historical market data from January 2023 to December 2023, with both agents starting with the same initial capital.",
      resolveDate: new Date(Date.now() + 86400000 * 5),
    },
  ];

  const market = mockMarkets.find((m) => m.id === id);
  return market || null;
};

// Mock function to get market trades
const getMarketTrades = async (marketId: string) => {
  // This would be replaced with an actual API call
  await new Promise((resolve) => setTimeout(resolve, 500));

  return [
    {
      id: "1",
      user: "Alex",
      outcome: "Yes",
      shares: 500,
      price: 0.67,
      timestamp: new Date(Date.now() - 3600000 * 2),
    },
    {
      id: "2",
      user: "Maria",
      outcome: "No",
      shares: 300,
      price: 0.33,
      timestamp: new Date(Date.now() - 3600000 * 3),
    },
    {
      id: "3",
      user: "Jordan",
      outcome: "Yes",
      shares: 1200,
      price: 0.66,
      timestamp: new Date(Date.now() - 3600000 * 5),
    },
    {
      id: "4",
      user: "Taylor",
      outcome: "Yes",
      shares: 800,
      price: 0.65,
      timestamp: new Date(Date.now() - 3600000 * 7),
    },
    {
      id: "5",
      user: "Sam",
      outcome: "No",
      shares: 1500,
      price: 0.34,
      timestamp: new Date(Date.now() - 3600000 * 8),
    },
  ];
};

// Mock function to get market comments
const getMarketComments = async (marketId: string) => {
  // This would be replaced with an actual API call
  await new Promise((resolve) => setTimeout(resolve, 500));

  return [
    {
      id: "1",
      user: "Alex",
      text: "I think Agent Athena will win because of its improved reinforcement learning algorithm.",
      timestamp: new Date(Date.now() - 3600000 * 5),
    },
    {
      id: "2",
      user: "Maria",
      text: "Zeus has better historical performance in volatile markets though. We might see some volatility in the test period.",
      timestamp: new Date(Date.now() - 3600000 * 7),
    },
    {
      id: "3",
      user: "Jordan",
      text: "The key will be how they handle the surprise market events. Athena seems better at adapting to black swan events.",
      timestamp: new Date(Date.now() - 3600000 * 10),
    },
  ];
};

export default function MarketPage() {
  const { marketId } = useParams();
  const router = useRouter();
  const [market, setMarket] = useState<Market | null>(null);
  const [loading, setLoading] = useState(true);
  const [trades, setTrades] = useState<any[]>([]);
  const [comments, setComments] = useState<any[]>([]);
  const [selectedOutcome, setSelectedOutcome] = useState<MarketOutcome | null>(
    null,
  );
  const [betAmount, setBetAmount] = useState<number>(100);
  const [sharesAmount, setSharesAmount] = useState<number>(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (typeof marketId === "string") {
          const marketData = await getMarketById(marketId);
          setMarket(marketData);

          if (marketData) {
            setSelectedOutcome(marketData.outcomes[0]);

            // Fetch related data
            const tradesData = await getMarketTrades(marketId);
            setTrades(tradesData);

            const commentsData = await getMarketComments(marketId);
            setComments(commentsData);
          }
        }
      } catch (error) {
        console.error("Error fetching market details:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [marketId]);

  // Calculate expected shares based on bet amount and selected outcome
  useEffect(() => {
    if (selectedOutcome) {
      const shares = betAmount / selectedOutcome.price;
      setSharesAmount(shares);
    }
  }, [betAmount, selectedOutcome]);

  if (loading) {
    return (
      <div className="container py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-muted rounded w-48"></div>
          <div className="h-10 bg-muted rounded w-full"></div>
          <div className="h-64 bg-muted rounded w-full"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="h-80 bg-muted rounded w-full"></div>
            <div className="h-80 bg-muted rounded w-full"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!market) {
    return (
      <div className="container py-8">
        <Button
          variant="outline"
          onClick={() => router.back()}
          className="mb-4"
        >
          <IconArrowBack className="mr-2 h-4 w-4" /> Back to Markets
        </Button>
        <Card>
          <CardContent className="py-12 text-center">
            <h3 className="text-xl font-semibold mb-2">Market Not Found</h3>
            <p className="text-muted-foreground">
              The market you're looking for doesn't exist or has been removed.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isPending = market.status === "pending";
  const isResolved = market.status === "resolved";
  const isActive = market.status === "active";
  const highestProbOutcome = [...market.outcomes].sort(
    (a, b) => b.probability - a.probability,
  )[0];

  return (
    <div className="container py-8">
      <Button variant="outline" onClick={() => router.back()} className="mb-4">
        <IconArrowBack className="mr-2 h-4 w-4" /> Back to Markets
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2 mb-2">
                <Badge
                  variant={
                    isPending ? "outline" : isResolved ? "secondary" : "default"
                  }
                >
                  {isPending ? "Pending" : isResolved ? "Resolved" : "Active"}
                </Badge>
                <Badge variant="outline">{market.category}</Badge>
                {market.trending && (
                  <Badge
                    variant="outline"
                    className="bg-amber-500/10 text-amber-500"
                  >
                    Trending
                  </Badge>
                )}
              </div>
              <CardTitle className="text-2xl font-bold">
                {market.question}
              </CardTitle>
              <CardDescription className="mt-2 text-sm">
                {market.description}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {market.outcomes.map((outcome) => (
                  <div key={outcome.id} className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">
                        {outcome.name}
                      </span>
                      <span className="text-sm font-medium">
                        {formatProbability(outcome.probability)}
                      </span>
                    </div>
                    <div className="relative w-full h-2 bg-secondary rounded-full overflow-hidden">
                      <div
                        className={`absolute top-0 left-0 h-full ${outcome.name === "Yes" ? "bg-emerald-500" : "bg-rose-500"}`}
                        style={{ width: `${outcome.probability * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
            <CardFooter className="flex justify-between text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <IconCoin className="h-4 w-4" />
                <span>Volume: {formatCurrency(market.volume)}</span>
              </div>
              <div className="flex items-center gap-1">
                <IconScale className="h-4 w-4" />
                <span>Liquidity: {formatCurrency(market.liquidity)}</span>
              </div>
              <div className="flex items-center gap-1">
                <IconClock className="h-4 w-4" />
                <span>
                  Resolves: {formatDate(market.resolveDate || market.endDate)}
                </span>
              </div>
            </CardFooter>
          </Card>

          <Tabs defaultValue="trades">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="trades">Recent Trades</TabsTrigger>
              <TabsTrigger value="comments">Comments</TabsTrigger>
              <TabsTrigger value="details">Details</TabsTrigger>
            </TabsList>

            <TabsContent value="trades" className="pt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">
                    Recent Market Activity
                  </CardTitle>
                  <CardDescription>
                    Latest trades made on this market
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {trades.length > 0 ? (
                    <div className="space-y-4">
                      {trades.map((trade) => (
                        <div
                          key={trade.id}
                          className="flex items-center justify-between border-b pb-3 last:border-0 last:pb-0"
                        >
                          <div className="flex items-center gap-3">
                            <Avatar>
                              <AvatarFallback>
                                {trade.user.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">{trade.user}</p>
                              <p className="text-sm text-muted-foreground">
                                Bought {trade.shares} shares of {trade.outcome}{" "}
                                at {formatProbability(trade.price)}
                              </p>
                            </div>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {new Intl.DateTimeFormat("en-US", {
                              hour: "numeric",
                              minute: "numeric",
                              day: "numeric",
                              month: "short",
                            }).format(trade.timestamp)}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">
                        No trades have been made on this market yet.
                      </p>
                    </div>
                  )}
                </CardContent>
                <CardFooter>
                  <Button variant="outline" className="w-full">
                    View All Trades
                  </Button>
                </CardFooter>
              </Card>
            </TabsContent>

            <TabsContent value="comments" className="pt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Discussion</CardTitle>
                  <CardDescription>
                    Join the conversation about this market
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {comments.length > 0 ? (
                    <div className="space-y-4">
                      {comments.map((comment) => (
                        <div
                          key={comment.id}
                          className="border-b pb-3 last:border-0 last:pb-0"
                        >
                          <div className="flex items-center gap-3 mb-2">
                            <Avatar>
                              <AvatarFallback>
                                {comment.user.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">{comment.user}</p>
                              <p className="text-sm text-muted-foreground">
                                {new Intl.DateTimeFormat("en-US", {
                                  hour: "numeric",
                                  minute: "numeric",
                                  day: "numeric",
                                  month: "short",
                                }).format(comment.timestamp)}
                              </p>
                            </div>
                          </div>
                          <p className="text-sm">{comment.text}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">
                        No comments yet. Be the first to comment!
                      </p>
                    </div>
                  )}
                </CardContent>
                <CardFooter className="flex-col gap-4">
                  <Input placeholder="Add your comment..." />
                  <Button className="w-full">Post Comment</Button>
                </CardFooter>
              </Card>
            </TabsContent>

            <TabsContent value="details" className="pt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Market Details</CardTitle>
                  <CardDescription>
                    Additional information about this market
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="text-sm font-medium text-muted-foreground mb-1">
                          Market ID
                        </h4>
                        <p className="text-sm">{market.id}</p>
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-muted-foreground mb-1">
                          Category
                        </h4>
                        <p className="text-sm">{market.category}</p>
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-muted-foreground mb-1">
                          Status
                        </h4>
                        <p className="text-sm">
                          {market.status.charAt(0).toUpperCase() +
                            market.status.slice(1)}
                        </p>
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-muted-foreground mb-1">
                          Created
                        </h4>
                        <p className="text-sm">
                          {formatDate(new Date(Date.now() - 86400000 * 2))}
                        </p>
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-muted-foreground mb-1">
                          Resolves
                        </h4>
                        <p className="text-sm">
                          {formatDate(market.resolveDate || market.endDate)}
                        </p>
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-muted-foreground mb-1">
                          Volume
                        </h4>
                        <p className="text-sm">
                          {formatCurrency(market.volume)}
                        </p>
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-muted-foreground mb-1">
                          Liquidity
                        </h4>
                        <p className="text-sm">
                          {formatCurrency(market.liquidity)}
                        </p>
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-muted-foreground mb-1">
                          Related Simulation
                        </h4>
                        <p className="text-sm">
                          <Button
                            variant="link"
                            className="h-auto p-0 text-sm"
                            onClick={() =>
                              router.push(
                                `/simulations/${market.engineId}/${market.simulationId}`,
                              )
                            }
                          >
                            View Simulation {market.simulationId}
                          </Button>
                        </p>
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <h4 className="text-sm font-medium mb-2">
                        Resolution Criteria
                      </h4>
                      <p className="text-sm">
                        This market will resolve to "Yes" if Agent Athena
                        achieves a higher total return than Agent Zeus at the
                        end of the simulation period. If both agents achieve
                        exactly the same return, the market will resolve to
                        "No". All results will be verified by the simulation
                        engine and published on-chain.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Most Likely Outcome</CardTitle>
              <CardDescription>Current market prediction</CardDescription>
            </CardHeader>
            <CardContent className="pb-2">
              <div className="flex items-center justify-center flex-col">
                <div
                  className={`text-6xl font-bold ${highestProbOutcome.name === "Yes" ? "text-emerald-500" : "text-rose-500"}`}
                >
                  {formatProbability(highestProbOutcome.probability)}
                </div>
                <p className="text-xl mt-2">{highestProbOutcome.name}</p>
              </div>

              <div className="mt-8 space-y-2 text-center">
                <p className="text-sm text-muted-foreground">
                  Probability has changed
                </p>
                <div className="flex items-center justify-center gap-1">
                  <IconTrendingUp className="h-4 w-4 text-emerald-500" />
                  <span className="text-emerald-500">
                    +3.2% in the last 24 hours
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Place a Bet</CardTitle>
              <CardDescription>
                Buy shares in the outcome you believe in
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="space-y-2">
                  <h4 className="text-sm font-medium">Select Outcome</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {market.outcomes.map((outcome) => (
                      <Button
                        key={outcome.id}
                        variant={
                          selectedOutcome?.id === outcome.id
                            ? "default"
                            : "outline"
                        }
                        className={`w-full ${outcome.name === "Yes" ? "border-emerald-500/20" : "border-rose-500/20"}`}
                        onClick={() => setSelectedOutcome(outcome)}
                      >
                        {outcome.name} ({formatProbability(outcome.probability)}
                        )
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <h4 className="text-sm font-medium">Bet Amount</h4>
                    <span className="text-sm text-muted-foreground">
                      {formatCurrency(betAmount)}
                    </span>
                  </div>
                  <Slider
                    defaultValue={[100]}
                    max={1000}
                    step={10}
                    onValueChange={(value) => setBetAmount(value[0])}
                  />
                  <div className="grid grid-cols-4 gap-2 mt-2">
                    {[100, 250, 500, 1000].map((amount) => (
                      <Button
                        key={amount}
                        variant="outline"
                        size="sm"
                        onClick={() => setBetAmount(amount)}
                      >
                        {formatCurrency(amount)}
                      </Button>
                    ))}
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <h4 className="text-sm font-medium">Transaction Summary</h4>
                  <div className="bg-muted rounded-lg p-3 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Outcome</span>
                      <span className="text-sm font-medium">
                        {selectedOutcome?.name}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Current Price</span>
                      <span className="text-sm font-medium">
                        {selectedOutcome
                          ? formatProbability(selectedOutcome.price)
                          : "-"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Amount</span>
                      <span className="text-sm font-medium">
                        {formatCurrency(betAmount)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Shares to Buy</span>
                      <span className="text-sm font-medium">
                        {sharesAmount.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between pt-2 border-t">
                      <span className="text-sm font-medium">
                        Potential Profit
                      </span>
                      <span className="text-sm font-medium">
                        {formatCurrency(sharesAmount - betAmount)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button
                className="w-full"
                disabled={!isActive || !selectedOutcome}
              >
                Place Bet
              </Button>
            </CardFooter>
          </Card>

          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() =>
                router.push(
                  `/simulations/${market.engineId}/${market.simulationId}`,
                )
              }
            >
              <IconChartLine className="mr-2 h-4 w-4" /> View Simulation
            </Button>
            <Button variant="outline" className="w-10 h-10 p-0">
              <IconShare className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
