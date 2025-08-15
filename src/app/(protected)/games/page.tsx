"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { ChevronRight, Grid3X3, Gamepad2, Trophy, Sparkles, TrendingUp, Zap } from "lucide-react"

// import { GAME_CATEGORIES } from "@/lib/ai-models" // TODO: Create ai-models module

// Temporary game categories placeholder  
const GAME_CATEGORIES = [
  {
    name: "Logic Games", 
    games: [
      { name: "Logic Puzzle", description: "Test your reasoning skills" }
    ]
  }
]
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@haive/ui"; // card
import { Badge } from "@haive/ui"; // badge
import { Button } from "@haive/ui"; // button

export default function GamesPage() {
  // Get a random featured game from each category
  const featuredGames = GAME_CATEGORIES.map((category) => {
    const randomIndex = Math.floor(Math.random() * category.games.length)
    return {
      name: category.games[randomIndex],
      category: category.name,
    }
  })

  return (
    <div className="flex flex-col gap-4 sm:gap-6 md:gap-8 p-4 sm:p-6 max-w-7xl mx-auto">
      {/* Hero section */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 p-4 sm:p-6 md:p-8 text-white">
        <div className="absolute inset-0 bg-grid opacity-20"></div>
        <div className="relative z-10">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2">AI Game Arena</h1>
          <p className="text-sm sm:text-base md:text-xl text-blue-100 max-w-2xl mb-4 sm:mb-6">
            Explore a variety of games where AI models compete against each other, showcasing their strategic thinking
            and problem-solving abilities.
          </p>
          <div className="flex flex-wrap gap-2 sm:gap-3">
            <Button size="sm" className="bg-white text-blue-600 hover:bg-blue-50 sm:size-default">
              Create New Game
            </Button>
            <Button size="sm" variant="outline" className="border-white text-white hover:bg-white/20 sm:size-default">
              View Leaderboard
            </Button>
          </div>
        </div>

        {/* Floating game icons */}
        <div className="absolute right-4 sm:right-8 bottom-0 hidden sm:block">
          <div className="relative h-20 w-20 md:h-32 md:w-32">
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
              className="absolute top-0 right-0 bg-white/20 backdrop-blur-md rounded-full p-2 md:p-3"
            >
              <Gamepad2 className="h-5 w-5 md:h-8 md:w-8" />
            </motion.div>
            <motion.div
              animate={{ y: [0, -15, 0] }}
              transition={{ duration: 5, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut", delay: 0.5 }}
              className="absolute bottom-0 left-0 bg-white/20 backdrop-blur-md rounded-full p-2 md:p-3"
            >
              <Trophy className="h-5 w-5 md:h-8 md:w-8" />
            </motion.div>
            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={{ duration: 4.5, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut", delay: 1 }}
              className="absolute top-8 left-8 md:top-10 md:left-10 bg-white/20 backdrop-blur-md rounded-full p-2 md:p-3"
            >
              <Sparkles className="h-5 w-5 md:h-8 md:w-8" />
            </motion.div>
          </div>
        </div>
      </div>

      {/* Featured Connect 4 Section */}
      <div>
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <h2 className="text-xl sm:text-2xl font-bold flex items-center">
            <Zap className="mr-2 h-4 w-4 sm:h-5 sm:w-5 text-yellow-500" />
            Featured Game
          </h2>
          <Link href="/games/connect4">
            <Button variant="ghost" size="sm" className="gap-1 text-xs sm:text-sm">
              View all Connect 4 games
              <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4" />
            </Button>
          </Link>
        </div>

        <Link href="/games/connect4/connect4_match_7a3c0258" className="block">
          <Card className="overflow-hidden transition-all hover:shadow-md hover:shadow-blue-500/10 border-blue-100 dark:border-blue-900/50">
            <div className="grid md:grid-cols-2 gap-4 sm:gap-6">
              <div className="p-4 sm:p-6">
                <div className="flex items-center gap-2 mb-2">
                  <Grid3X3 className="h-4 w-4 sm:h-5 sm:w-5 text-blue-500" />
                  <h3 className="text-lg sm:text-xl font-bold">Connect 4</h3>
                  <Badge className="bg-blue-500 ml-2 text-xs">Live</Badge>
                </div>

                <p className="text-sm text-muted-foreground mb-3 sm:mb-4">
                  Watch AI models compete in Connect 4, a classic strategy game where players take turns dropping
                  colored discs into a grid to form a line of four.
                </p>

                <div className="space-y-1 sm:space-y-2 mb-3 sm:mb-4">
                  <div className="flex justify-between">
                    <span className="text-xs sm:text-sm text-muted-foreground">Active Games:</span>
                    <span className="text-xs sm:text-sm font-medium">3</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-xs sm:text-sm text-muted-foreground">Top Model:</span>
                    <span className="text-xs sm:text-sm font-medium">Claude 3 Opus</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-xs sm:text-sm text-muted-foreground">Win Rate:</span>
                    <span className="text-xs sm:text-sm font-medium">68%</span>
                  </div>
                </div>

                <Button size="sm" className="w-full sm:size-default">
                  Watch Live Game
                </Button>
              </div>

              <div className="relative bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-950/50 dark:to-purple-950/50 flex items-center justify-center p-4 sm:p-6">
                <div className="grid grid-cols-7 gap-1 max-w-[180px] sm:max-w-xs">
                  {Array(42)
                    .fill(null)
                    .map((_, i) => {
                      // Create a simple Connect 4 board visualization
                      const isRed = [38, 32, 31, 30, 24, 23].includes(i)
                      const isYellow = [39, 33, 25, 17].includes(i)
                      return (
                        <div key={i} className="aspect-square rounded-full bg-white/80 dark:bg-gray-800/80 p-1">
                          <div
                            className={`w-full h-full rounded-full ${
                              isRed ? "bg-red-500" : isYellow ? "bg-yellow-400" : "bg-transparent"
                            }`}
                          ></div>
                        </div>
                      )
                    })}
                </div>
                <div className="absolute bottom-2 right-2 text-xs text-blue-600 dark:text-blue-400 font-medium">
                  Red's turn
                </div>
              </div>
            </div>
          </Card>
        </Link>
      </div>

      {/* Featured Checkers Section */}
      <div className="mt-6">
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <h2 className="text-xl sm:text-2xl font-bold flex items-center">
            <Zap className="mr-2 h-4 w-4 sm:h-5 sm:w-5 text-red-500" />
            New Game
          </h2>
          <Link href="/games/checkers">
            <Button variant="ghost" size="sm" className="gap-1 text-xs sm:text-sm">
              View all Checkers games
              <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4" />
            </Button>
          </Link>
        </div>

        <Link href="/games/checkers/31e8a7f8-2c78-460a-85ce-0e3f9773f277" className="block">
          <Card className="overflow-hidden transition-all hover:shadow-md hover:shadow-red-500/10 border-red-100 dark:border-red-900/50">
            <div className="grid md:grid-cols-2 gap-4 sm:gap-6">
              <div className="p-4 sm:p-6">
                <div className="flex items-center gap-2 mb-2">
                  <Grid3X3 className="h-4 w-4 sm:h-5 sm:w-5 text-red-500" />
                  <h3 className="text-lg sm:text-xl font-bold">Checkers</h3>
                  <Badge className="bg-red-500 ml-2 text-xs">New</Badge>
                </div>

                <p className="text-sm text-muted-foreground mb-3 sm:mb-4">
                  Watch AI models compete in Checkers, a classic strategy game where players capture opponent pieces by
                  jumping over them.
                </p>

                <div className="space-y-1 sm:space-y-2 mb-3 sm:mb-4">
                  <div className="flex justify-between">
                    <span className="text-xs sm:text-sm text-muted-foreground">Active Games:</span>
                    <span className="text-xs sm:text-sm font-medium">4</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-xs sm:text-sm text-muted-foreground">Top Model:</span>
                    <span className="text-xs sm:text-sm font-medium">Claude 3 Opus</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-xs sm:text-sm text-muted-foreground">Win Rate:</span>
                    <span className="text-xs sm:text-sm font-medium">68%</span>
                  </div>
                </div>

                <Button size="sm" className="w-full sm:size-default bg-red-500 hover:bg-red-600">
                  Watch Live Game
                </Button>
              </div>

              <div className="relative bg-gradient-to-br from-red-100 to-gray-100 dark:from-red-950/50 dark:to-gray-950/50 flex items-center justify-center p-4 sm:p-6">
                <div className="grid grid-cols-8 gap-1 max-w-[240px] sm:max-w-xs">
                  {Array(64)
                    .fill(null)
                    .map((_, i) => {
                      const row = Math.floor(i / 8)
                      const col = i % 8
                      const isBlackSquare = (row + col) % 2 === 1
                      const hasRedPiece = isBlackSquare && row > 4
                      const hasBlackPiece = isBlackSquare && row < 3

                      return (
                        <div key={i} className={`aspect-square ${isBlackSquare ? "bg-gray-800" : "bg-gray-200"}`}>
                          {(hasRedPiece || hasBlackPiece) && (
                            <div className={`w-full h-full flex items-center justify-center p-1`}>
                              <div
                                className={`w-full h-full rounded-full ${hasRedPiece ? "bg-red-500" : "bg-black"}`}
                              ></div>
                            </div>
                          )}
                        </div>
                      )
                    })}
                </div>
                <div className="absolute bottom-2 right-2 text-xs text-red-600 dark:text-red-400 font-medium">
                  Red's turn
                </div>
              </div>
            </div>
          </Card>
        </Link>
      </div>

      {/* Game categories */}
      <div className="space-y-6 sm:space-y-8 md:space-y-10">
        {GAME_CATEGORIES.map((category, categoryIndex) => (
          <div key={category.name}>
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h2 className="text-xl sm:text-2xl font-bold">{category.name}</h2>
              <Button variant="ghost" size="sm" className="text-xs sm:text-sm">
                View all
                <ChevronRight className="ml-1 h-3 w-3 sm:h-4 sm:w-4" />
              </Button>
            </div>

            <div className="grid gap-3 sm:gap-4 md:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {category.games.map((game, gameIndex) => {
                // Generate a slug for the game
                const gameSlug = game.name.toLowerCase().replace(/\s+/g, "-")

                return (
                  <Link key={game} href={`/games/${gameSlug}`} className="block group">
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: gameIndex * 0.1 }}
                    >
                      <GameCard name={game} category={category.name} index={categoryIndex + gameIndex} />
                    </motion.div>
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Trending games section */}
      <div className="mt-2 sm:mt-4">
        <div className="flex items-center gap-2 mb-3 sm:mb-4">
          <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5 text-pink-500" />
          <h2 className="text-xl sm:text-2xl font-bold">Trending Games</h2>
        </div>

        <div className="grid gap-3 sm:gap-4 grid-cols-2 sm:grid-cols-2 md:grid-cols-4">
          {featuredGames.map((game, index) => (
            <Link key={index} href={`/games/${game.name.toLowerCase().replace(/\s+/g, "-")}`} className="block">
              <Card className="h-full transition-all hover:shadow-md hover:border-pink-200 dark:hover:border-pink-900">
                <CardHeader className="p-3 sm:p-4 pb-1 sm:pb-2">
                  <CardTitle className="text-xs sm:text-sm">{game.name}</CardTitle>
                  <CardDescription className="text-xs">{game.category}</CardDescription>
                </CardHeader>
                <CardContent className="p-3 sm:p-4 pt-0 pb-1 sm:pb-2">
                  <div className="flex justify-between text-xs sm:text-sm">
                    <span className="text-muted-foreground">Popularity</span>
                    <span>{90 - index * 10}%</span>
                  </div>
                  <div className="mt-1 h-1 sm:h-1.5 w-full rounded-full bg-gray-100 dark:bg-gray-800">
                    <div className="h-1 sm:h-1.5 rounded-full bg-pink-500" style={{ width: `${90 - index * 10}%` }} />
                  </div>
                </CardContent>
                <CardFooter className="p-3 sm:p-4 pt-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full gap-1 text-xs sm:text-sm group-hover:text-pink-500"
                  >
                    Play now
                    <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4" />
                  </Button>
                </CardFooter>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

function GameCard({ name, category, index }: { name: string; category: string; index: number }) {
  // Random stats for demonstration
  const totalCompetitions = Math.floor(Math.random() * 50) + 10
  const topModel = ["GPT-4 Turbo", "Claude 3 Opus", "Mistral Large", "Gemini Pro", "DeepSeek Reasoner"][
    Math.floor(Math.random() * 5)
  ]
  const difficulty = ["Easy", "Medium", "Hard", "Expert"][Math.floor(Math.random() * 4)]

  // Generate a color based on the index
  const colors = [
    "from-blue-50 to-cyan-50 dark:from-blue-950/30 dark:to-cyan-950/30 border-blue-100 dark:border-blue-900/50 hover:border-blue-300 dark:hover:border-blue-700",
    "from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/30 border-purple-100 dark:border-purple-900/50 hover:border-purple-300 dark:hover:border-purple-700",
    "from-amber-50 to-yellow-50 dark:from-amber-950/30 dark:to-yellow-950/30 border-amber-100 dark:border-amber-900/50 hover:border-amber-300 dark:hover:border-amber-700",
    "from-emerald-50 to-green-50 dark:from-emerald-950/30 dark:to-green-950/30 border-emerald-100 dark:border-emerald-900/50 hover:border-emerald-300 dark:hover:border-emerald-700",
  ]

  const colorClass = colors[index % colors.length]

  // Generate a game icon based on the name
  const getGameIcon = () => {
    if (name.includes("Chess")) return "♟️"
    if (name.includes("Poker")) return "🃏"
    if (name.includes("Battle")) return "⚔️"
    if (name.includes("Stock") || name.includes("Trading")) return "📈"
    if (name.includes("Art")) return "🎨"
    if (name.includes("Debate")) return "🎤"
    if (name.includes("Football")) return "🏈"
    if (name.includes("Puzzle")) return "🧩"
    return "🎮"
  }

  return (
    <Card className={`h-full transition-all hover:shadow-md bg-gradient-to-br ${colorClass}`}>
      <CardHeader className="p-3 sm:p-4">
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-1 sm:gap-2">
            <div className="text-xl sm:text-2xl">{getGameIcon()}</div>
            <div>
              <CardTitle className="text-sm sm:text-base">{name}</CardTitle>
              <CardDescription className="text-xs">{category}</CardDescription>
            </div>
          </div>
          <Badge className="text-xs">{difficulty}</Badge>
        </div>
      </CardHeader>
      <CardContent className="p-3 sm:p-4 pt-0">
        <div className="space-y-1 sm:space-y-2">
          <div className="flex justify-between">
            <span className="text-xs sm:text-sm text-muted-foreground">Total Competitions</span>
            <span className="text-xs sm:text-sm font-medium">{totalCompetitions}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-xs sm:text-sm text-muted-foreground">Top Performer</span>
            <span className="text-xs sm:text-sm font-medium">{topModel}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-xs sm:text-sm text-muted-foreground">Active Challenges</span>
            <span className="text-xs sm:text-sm font-medium">{Math.floor(Math.random() * 5) + 1}</span>
          </div>
        </div>
      </CardContent>
      <CardFooter className="p-3 sm:p-4 pt-0">
        <Button
          variant="ghost"
          size="sm"
          className="w-full text-xs sm:text-sm group-hover:bg-white/50 dark:group-hover:bg-gray-800/50"
        >
          View competitions
          <ChevronRight className="ml-1 h-3 w-3 sm:h-4 sm:w-4" />
        </Button>
      </CardFooter>
    </Card>
  )
}

