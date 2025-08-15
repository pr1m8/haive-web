"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { 
  MessageSquare, 
  Sparkles, 
  Brain, 
  Zap, 
  TrendingUp, 
  Users, 
  Clock, 
  ArrowUpRight,
  BarChart3,
  Activity,
  ChevronRight,
  Plus,
  Star,
  Flame,
  Target
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@haive/ui"
import { Badge } from "@haive/ui"
import { Button } from "@haive/ui"
import { Progress } from "@haive/ui"
import Link from "next/link";

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      setLoading(false);
    };

    fetchUser();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent"></div>
          <p className="text-sm text-muted-foreground">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 -m-6">
      <div className="p-6">
        {/* Hero Section */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 text-white mb-8">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative p-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold mb-2">
                  Welcome back{user?.email ? `, ${user.email.split('@')[0]}` : ''}! 
                </h1>
                <p className="text-purple-100 text-lg">
                  Ready to build something amazing with AI?
                </p>
              </div>
              <div className="hidden md:flex items-center gap-4">
                <div className="text-right">
                  <div className="text-2xl font-bold">1,247</div>
                  <div className="text-purple-200 text-sm">Total Interactions</div>
                </div>
                <div className="w-px h-12 bg-purple-300"></div>
                <div className="text-right">
                  <div className="text-2xl font-bold">4.8★</div>
                  <div className="text-purple-200 text-sm">Avg Rating</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
          <Link href="/assistant-ui">
            <Card className="group cursor-pointer transition-all hover:shadow-lg hover:-translate-y-1 border-0 bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-950/20 dark:to-indigo-950/20">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-500 text-white group-hover:scale-110 transition-transform">
                    <Sparkles className="h-6 w-6" />
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-purple-400 group-hover:text-purple-600 transition-colors" />
                </div>
                <h3 className="font-semibold text-lg mb-1">Assistant UI</h3>
                <p className="text-sm text-muted-foreground">Advanced chat interface with tools</p>
                <Badge className="mt-3 bg-purple-100 text-purple-700 hover:bg-purple-100">New</Badge>
              </CardContent>
            </Card>
          </Link>

          <Link href="/chat">
            <Card className="group cursor-pointer transition-all hover:shadow-lg hover:-translate-y-1 border-0 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white group-hover:scale-110 transition-transform">
                    <MessageSquare className="h-6 w-6" />
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-blue-400 group-hover:text-blue-600 transition-colors" />
                </div>
                <h3 className="font-semibold text-lg mb-1">Start Chat</h3>
                <p className="text-sm text-muted-foreground">Begin a new conversation</p>
                <div className="mt-3 flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-xs text-green-600">Ready</span>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/playground">
            <Card className="group cursor-pointer transition-all hover:shadow-lg hover:-translate-y-1 border-0 bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-950/20 dark:to-green-950/20">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-500 to-green-500 text-white group-hover:scale-110 transition-transform">
                    <Brain className="h-6 w-6" />
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-emerald-400 group-hover:text-emerald-600 transition-colors" />
                </div>
                <h3 className="font-semibold text-lg mb-1">Playground</h3>
                <p className="text-sm text-muted-foreground">Test and experiment with AI</p>
                <Badge variant="outline" className="mt-3">Beta</Badge>
              </CardContent>
            </Card>
          </Link>

          <Link href="/models">
            <Card className="group cursor-pointer transition-all hover:shadow-lg hover:-translate-y-1 border-0 bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950/20 dark:to-red-950/20">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 text-white group-hover:scale-110 transition-transform">
                    <Zap className="h-6 w-6" />
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-orange-400 group-hover:text-orange-600 transition-colors" />
                </div>
                <h3 className="font-semibold text-lg mb-1">AI Models</h3>
                <p className="text-sm text-muted-foreground">Browse available models</p>
                <div className="mt-3 text-xs text-orange-600">7 models available</div>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Stats & Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Usage Stats */}
          <div className="lg:col-span-2">
            <Card className="border-0 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-primary" />
                  Usage Overview
                </CardTitle>
                <CardDescription>Your AI interaction metrics this month</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">1,247</div>
                    <div className="text-sm text-muted-foreground">Total Chats</div>
                    <div className="text-xs text-green-600 flex items-center justify-center gap-1 mt-1">
                      <TrendingUp className="h-3 w-3" />
                      +12%
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">89</div>
                    <div className="text-sm text-muted-foreground">API Calls</div>
                    <div className="text-xs text-green-600 flex items-center justify-center gap-1 mt-1">
                      <TrendingUp className="h-3 w-3" />
                      +23%
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-emerald-600">4.8</div>
                    <div className="text-sm text-muted-foreground">Avg Rating</div>
                    <div className="flex justify-center mt-1">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`h-3 w-3 ${i < 5 ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} />
                      ))}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">7</div>
                    <div className="text-sm text-muted-foreground">Models Used</div>
                    <div className="text-xs text-muted-foreground mt-1">GPT-4, Claude...</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Stats */}
          <div className="space-y-4">
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Activity className="h-4 w-4 text-green-500" />
                  System Status
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">API Response Time</span>
                  <span className="text-sm font-medium text-green-600">Fast</span>
                </div>
                <Progress value={85} className="h-2" />
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Average: 234ms</span>
                  <span className="text-green-600">Excellent</span>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Flame className="h-4 w-4 text-orange-500" />
                  Credits Usage
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">This Month</span>
                  <span className="text-sm font-medium">2,456 / 5,000</span>
                </div>
                <Progress value={49} className="h-2" />
                <div className="text-xs text-muted-foreground">
                  2,544 credits remaining
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Recent Activity & Trending */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Activity */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { action: "Started new chat session", time: "2 min ago", type: "chat", color: "bg-blue-500" },
                  { action: "Generated code snippet", time: "15 min ago", type: "code", color: "bg-green-500" },
                  { action: "Analyzed data visualization", time: "1 hour ago", type: "analysis", color: "bg-purple-500" },
                  { action: "Used GPT-4 for research", time: "2 hours ago", type: "research", color: "bg-orange-500" }
                ].map((item, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 rounded-lg hover:bg-secondary/50 transition-colors">
                    <div className={`w-2 h-2 rounded-full ${item.color}`}></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{item.action}</p>
                      <p className="text-xs text-muted-foreground">{item.time}</p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                ))}
              </div>
              <Button variant="outline" className="w-full mt-4">
                View All Activity
              </Button>
            </CardContent>
          </Card>

          {/* Trending & Recommendations */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                Recommended for You
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-950/20 dark:to-indigo-950/20 border border-purple-100 dark:border-purple-900">
                  <div className="flex items-start gap-3">
                    <Sparkles className="h-5 w-5 text-purple-500 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-sm">Try Assistant UI</h4>
                      <p className="text-xs text-muted-foreground mt-1">
                        Experience our new advanced chat interface with enhanced capabilities
                      </p>
                      <Button size="sm" className="mt-2 bg-purple-500 hover:bg-purple-600">
                        Get Started
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20 border border-blue-100 dark:border-blue-900">
                  <div className="flex items-start gap-3">
                    <Brain className="h-5 w-5 text-blue-500 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-sm">API Integration</h4>
                      <p className="text-xs text-muted-foreground mt-1">
                        Connect your applications with our powerful AI APIs
                      </p>
                      <Button size="sm" variant="outline" className="mt-2">
                        Learn More
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-gradient-to-r from-emerald-50 to-green-50 dark:from-emerald-950/20 dark:to-green-950/20 border border-emerald-100 dark:border-emerald-900">
                  <div className="flex items-start gap-3">
                    <Users className="h-5 w-5 text-emerald-500 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-sm">Team Collaboration</h4>
                      <p className="text-xs text-muted-foreground mt-1">
                        Share projects and collaborate with your team members
                      </p>
                      <Button size="sm" variant="outline" className="mt-2">
                        Coming Soon
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}