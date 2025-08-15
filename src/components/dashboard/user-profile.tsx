import { createClient } from "@/utils/supabase/client";
import { useEffect, useState } from "react";

export interface UserProfileProps {
  userName: string;
  userEmail: string;
  userAvatar?: string;
  userInitial: string;
  level: number;
  title: string;
  xp: number;
  nextLevelXp: number;
}

export function UserProfile({
  userName,
  userEmail,
  userAvatar,
  userInitial,
  level,
  title,
  xp,
  nextLevelXp,
}: UserProfileProps) {
  return (
    <div className="bg-neutral-900/40 rounded-xl p-6 mb-6">
      <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
        <div className="h-16 w-16 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
          {userAvatar ? (
            <img
              src={userAvatar}
              alt={userName}
              className="h-full w-full rounded-full object-cover"
            />
          ) : (
            <span className="text-2xl font-medium text-primary">
              {userInitial}
            </span>
          )}
        </div>
        <div className="flex-1">
          <h3 className="text-xl font-semibold">{userName}</h3>
          <p className="text-muted-foreground">{userEmail}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-amber-500">★</span>
            <span>
              Level {level} • {title}
            </span>
          </div>
        </div>
        <div className="flex flex-col items-end">
          <div className="text-sm mb-1">
            XP Progress: {xp}/{nextLevelXp}
          </div>
          <div className="w-48 h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="bg-primary h-full"
              style={{ width: `${(xp / nextLevelXp) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
}
