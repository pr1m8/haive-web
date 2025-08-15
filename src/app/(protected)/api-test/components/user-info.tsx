"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { Button } from "@haive/ui"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@haive/ui"
import { RefreshCw, UserIcon } from "lucide-react";

export function UserInfo() {
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    setLoading(true);
    try {
      const supabase = createClient();
      
      // Get the user
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      
      // Get the profile data
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userData.user?.id)
        .single();
        
      if (profileError && profileError.code !== 'PGRST116') {
        // PGRST116 is "no rows returned" which is ok for new users
        console.warn("Profile fetch error:", profileError);
      }
      
      // Combine user and profile data
      setUserData({
        user: userData.user,
        profile: profile || null,
        session: (await supabase.auth.getSession()).data.session
      });
    } catch (error) {
      console.error("Error fetching user data:", error);
    } finally {
      setLoading(false);
    }
  };

  const copyUserData = () => {
    if (userData) {
      navigator.clipboard.writeText(JSON.stringify(userData, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <Card className="bg-gray-900 border-gray-800 shadow-md">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-center">
          <CardTitle className="text-lg flex items-center gap-2 text-gray-100">
            <span className="text-blue-400">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
            </span>
            User Data
          </CardTitle>
          <Button variant="outline" size="sm" onClick={fetchUserData} disabled={loading} className="h-8 px-2 bg-gray-800 border-gray-700 hover:bg-gray-700 text-gray-200">
            {loading ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
          </Button>
        </div>
        <CardDescription className="text-gray-400">Your authenticated user information</CardDescription>
      </CardHeader>
      <CardContent className="pt-4">
        {loading ? (
          <div className="py-6 text-center text-gray-400 flex flex-col items-center gap-2">
            <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-blue-400"></div>
            <span className="text-sm">Loading user data...</span>
          </div>
        ) : userData ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 mb-2">
              <div className="bg-blue-900/30 text-blue-400 p-1.5 rounded-full">
                <UserIcon className="h-4 w-4" />
              </div>
              <span className="text-sm font-medium text-gray-200">{userData.user?.email || "Anonymous"}</span>
              <Button 
                variant="outline" 
                size="sm" 
                className="ml-auto h-8 text-xs bg-gray-800 border-gray-700 hover:bg-gray-700 text-gray-200" 
                onClick={copyUserData}
              >
                {copied ? "Copied!" : "Copy JSON"}
              </Button>
            </div>
            <div className="max-h-[200px] overflow-y-auto bg-gray-800 p-3 rounded-md border border-gray-700">
              <pre className="text-xs font-mono whitespace-pre-wrap text-gray-300">
                {JSON.stringify(userData, null, 2)}
              </pre>
            </div>
          </div>
        ) : (
          <div className="py-6 text-center text-gray-400">
            No user data available. Please log in.
          </div>
        )}
      </CardContent>
    </Card>
  );
} 