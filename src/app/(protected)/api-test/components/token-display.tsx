"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { Input } from "@haive/ui"
import { Button } from "@haive/ui"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@haive/ui"
import { CheckCircle, CopyIcon } from "lucide-react";

export function TokenDisplay() {
  const [token, setToken] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchToken();
  }, []);

  const fetchToken = async () => {
    const supabase = createClient();
    const { data } = await supabase.auth.getSession();
    if (data.session) {
      setToken(data.session.access_token);
    }
  };

  const copyToken = () => {
    navigator.clipboard.writeText(token);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card className="bg-gray-900 border-gray-800 shadow-md">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2 text-gray-100">
          <span className="text-blue-400">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
          </span>
          Authentication
        </CardTitle>
        <CardDescription className="text-gray-400">Your current authentication token</CardDescription>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="flex gap-2">
          <Input 
            value={token} 
            readOnly 
            className="font-mono text-xs bg-gray-800 border-gray-700 text-gray-200" 
          />
          <Button variant="outline" size="icon" onClick={copyToken} className="bg-gray-800 border-gray-700 hover:bg-gray-700 text-gray-200">
            {copied ? <CheckCircle className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
} 