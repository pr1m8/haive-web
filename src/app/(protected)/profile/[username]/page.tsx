"use client";

import { useState, useEffect } from "react";
import { notFound } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@haive/ui"
import { Card, CardContent, CardHeader, CardTitle } from "@haive/ui"
import { Avatar, AvatarFallback, AvatarImage } from "@haive/ui"
import { Badge } from "@haive/ui"
import { Button } from "@haive/ui"
import { IconBrandGithub } from "@tabler/icons-react";

interface ProfileParams {
  params: Promise<{
    username: string;
  }>;
}

export default function PublicProfilePage({ params }: ProfileParams) {
  const [username, setUsername] = useState<string>("");
  
  useEffect(() => {
    params.then((resolvedParams) => {
      setUsername(resolvedParams.username);
    });
  }, [params]);

  const [profile, setProfile] = useState<any>(null);
  const [isCurrentUser, setIsCurrentUser] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!username) return;
    
    const fetchProfile = async () => {
      setLoading(true);
      const supabase = createClient();

      // First check if the current user is logged in
      const {
        data: { user },
      } = await supabase.auth.getUser();

      // Fetch the profile based on username
      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("username", username)
          .single();

        if (error || !data) {
          console.error("Error fetching profile:", error);
          setError("Profile not found");
          setLoading(false);
          return;
        }

        setProfile(data);

        // Check if this profile belongs to the current user
        if (user && user.id === data.id) {
          setIsCurrentUser(true);
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
        setError("An error occurred while fetching the profile");
      }

      setLoading(false);
    };

    fetchProfile();
  }, [username]);

  // Show 404 if profile not found
  if (!loading && !profile) {
    return notFound();
  }

  // Show loading state
  if (loading) {
    return (
      <div className="container max-w-4xl py-8">
        <div className="flex items-center justify-center h-[50vh]">
          <p>Loading profile...</p>
        </div>
      </div>
    );
  }

  const getInitials = (name: string | null) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  return (
    <div className="container max-w-4xl py-8">
      <Card className="mb-8">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex flex-col items-center md:items-start">
              <Avatar className="h-24 w-24 mb-4">
                <AvatarImage
                  src={profile.avatar_url}
                  alt={profile.display_name || profile.username}
                />
                <AvatarFallback>
                  {getInitials(profile.display_name)}
                </AvatarFallback>
              </Avatar>

              {isCurrentUser && (
                <Button variant="outline" size="sm" className="mb-4">
                  Edit Profile
                </Button>
              )}
            </div>

            <div className="flex-1">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4">
                <div>
                  <h1 className="text-2xl font-bold">
                    {profile.display_name || profile.username}
                  </h1>
                  <p className="text-muted-foreground">@{profile.username}</p>
                </div>

                <div className="flex gap-2 mt-4 md:mt-0">
                  {profile.user_role && (
                    <Badge variant="outline" className="text-xs capitalize">
                      {profile.user_role}
                    </Badge>
                  )}
                </div>
              </div>

              {profile.bio && <p className="mb-4">{profile.bio}</p>}

              <div className="flex flex-wrap gap-3 mt-4">
                {profile.github_username && (
                  <a
                    href={`https://github.com/${profile.github_username}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <IconBrandGithub className="h-4 w-4" />
                    {profile.github_username}
                  </a>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="contributions" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-6">
          <TabsTrigger value="contributions">Contributions</TabsTrigger>
          <TabsTrigger value="agents">Agents</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>

        <TabsContent value="contributions">
          <Card>
            <CardHeader>
              <CardTitle>Contributions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center min-h-[200px] text-muted-foreground">
                No contributions yet
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="agents">
          <Card>
            <CardHeader>
              <CardTitle>Agents</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center min-h-[200px] text-muted-foreground">
                No agents published yet
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity">
          <Card>
            <CardHeader>
              <CardTitle>Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center min-h-[200px] text-muted-foreground">
                No recent activity
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
