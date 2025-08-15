"use client";

import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@haive/ui"
import { Button } from "@haive/ui"
import { Textarea } from "@haive/ui"
import { Avatar, AvatarFallback, AvatarImage } from "@haive/ui"
import { IconSend } from "@tabler/icons-react";

interface Comment {
  id: string;
  user: {
    name: string;
    avatar?: string;
  };
  content: string;
  timestamp: string;
}

interface CommentsTabProps {
  comments: Comment[];
}

export function CommentsTab({ comments }: CommentsTabProps) {
  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Comments</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4 mb-4 max-h-96 overflow-y-auto">
          {comments.length > 0 ? (
            comments.map((comment: Comment) => (
              <div key={comment.id} className="flex gap-3 pb-4 border-b">
                <Avatar className="h-8 w-8">
                  {comment.user.avatar && (
                    <AvatarImage
                      src={comment.user.avatar}
                      alt={comment.user.name}
                    />
                  )}
                  <AvatarFallback>{comment.user.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex justify-between mb-1">
                    <span className="font-medium text-sm">
                      {comment.user.name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatTime(comment.timestamp)}
                    </span>
                  </div>
                  <p className="text-sm">{comment.content}</p>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No comments yet. Be the first to comment!
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex gap-2 border-t pt-4">
        <Textarea placeholder="Add a comment..." className="min-h-9 flex-1" />
        <Button size="sm" className="shrink-0">
          <IconSend size={16} />
        </Button>
      </CardFooter>
    </Card>
  );
}
