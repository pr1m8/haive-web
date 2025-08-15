"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@haive/ui"
import { Button } from "@haive/ui"
import { formatDistanceToNow } from "date-fns";
import { Trash2 } from "lucide-react";

export function ApiKeysList({ apiKeys }: { apiKeys: any[] }) {
  if (!apiKeys.length) return null;

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Your API Keys</h2>
      <div className="space-y-4">
        {apiKeys.map((key) => (
          <Card key={key.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>{key.name}</CardTitle>
                  <CardDescription>
                    Created{" "}
                    {formatDistanceToNow(new Date(key.created_at), {
                      addSuffix: true,
                    })}
                    {key.expires_at && (
                      <>
                        {" "}
                        • Expires{" "}
                        {formatDistanceToNow(new Date(key.expires_at), {
                          addSuffix: true,
                        })}
                      </>
                    )}
                  </CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-red-500 hover:text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center">
                <div className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded-full">
                  sk_•••••••••{key.api_key ? key.api_key.slice(-4) : "••••"}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
