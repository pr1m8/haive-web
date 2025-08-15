"use client";

import { useRouter } from "next/navigation";
import { Button } from "@haive/ui"
import { Avatar, AvatarFallback, AvatarImage } from "@haive/ui"
import {
  IconUser,
  IconSettings,
  IconDeviceFloppy,
  IconEdit,
} from "@tabler/icons-react";

interface ProfileHeaderProps {
  user: {
    name: string;
    avatar: string;
    role: string;
    createdAt: string;
  };
  isEditing: boolean;
  onEdit: () => void;
  onSave: () => void;
}

export function ProfileHeader({
  user,
  isEditing,
  onEdit,
  onSave,
}: ProfileHeaderProps) {
  const router = useRouter();

  return (
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div className="flex items-center space-x-4">
        <Avatar className="h-16 w-16">
          <AvatarImage src={user.avatar} alt={user.name} />
          <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-2xl font-bold">{user.name}</h1>
          <p className="text-muted-foreground flex items-center">
            <IconUser className="mr-1 h-4 w-4" />
            {user.role} · Joined {new Date(user.createdAt).toLocaleDateString()}
          </p>
        </div>
      </div>

      <div className="flex space-x-2">
        <Button variant="outline" onClick={() => router.push("/settings")}>
          <IconSettings className="mr-2 h-4 w-4" />
          Settings
        </Button>
        {isEditing ? (
          <Button onClick={onSave}>
            <IconDeviceFloppy className="mr-2 h-4 w-4" />
            Save
          </Button>
        ) : (
          <Button onClick={onEdit}>
            <IconEdit className="mr-2 h-4 w-4" />
            Edit Profile
          </Button>
        )}
      </div>
    </div>
  );
}
