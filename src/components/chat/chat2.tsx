"use client";

import type { Attachment, Message } from "ai";
import { useState } from "react";
import useSWR, { useSWRConfig } from "swr";
import { ChatHeader } from "@/components/chat/chat-header";
import { Block } from "./block";
import { MultimodalInput } from "./multimodal-input";
import { Messages } from "./messages";
import { VisibilityType } from "./visibility-selector";
import { useBlockSelector } from "@/hooks/chat/use-block";
import { useWebSocketChat } from "@/hooks/chat/useWebSocketChat";

export function Chat({
  id,
  initialMessages,
  selectedModelId,
  selectedVisibilityType,
  isReadonly,
}: {
  id: string;
  initialMessages: Array<Message>;
  selectedModelId: string;
  selectedVisibilityType: VisibilityType;
  isReadonly: boolean;
}) {
  const { mutate } = useSWRConfig();
  const isBlockVisible = useBlockSelector((state) => state.isVisible);
  const [attachments, setAttachments] = useState<Array<Attachment>>([]);

  // Replace useChat with our WebSocket implementation
  const {
    messages,
    sendMessage,
    input,
    setInput,
    isLoading,
    checkpoints,
    currentState,
    restoreCheckpoint,
  } = useWebSocketChat({
    id,
    initialCheckpoint: null,
    onStateChange: () => {
      mutate("/api/history");
    },
  });

  // Maintain compatibility with their interface
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    await sendMessage(input);
  };

  const stop = () => {
    // Implement if needed
  };

  const reload = async () => {
    // Use checkpoint restoration
    const latestCheckpoint = checkpoints[checkpoints.length - 1];
    if (latestCheckpoint) {
      await restoreCheckpoint(latestCheckpoint.checkpoint_id);
    }
  };

  // Keep their vote functionality
  const { data: votes } = useSWR<Array<Vote>>(
    `/api/vote?chatId=${id}`,
    fetcher,
  );

  return (
    <>
      <div className="flex flex-col min-w-0 h-dvh bg-background">
        <ChatHeader
          chatId={id}
          selectedModelId={selectedModelId}
          selectedVisibilityType={selectedVisibilityType}
          isReadonly={isReadonly}
        />

        <Messages
          chatId={id}
          isLoading={isLoading}
          votes={votes}
          messages={messages}
          setMessages={setMessages}
          reload={reload}
          isReadonly={isReadonly}
          isBlockVisible={isBlockVisible}
          checkpoints={checkpoints} // Add checkpoint support
          onRestoreCheckpoint={restoreCheckpoint} // Add restoration capability
        />

        <form className="flex mx-auto px-4 bg-background pb-4 md:pb-6 gap-2 w-full md:max-w-3xl">
          {!isReadonly && (
            <MultimodalInput
              chatId={id}
              input={input}
              setInput={setInput}
              handleSubmit={handleSubmit}
              isLoading={isLoading}
              stop={stop}
              attachments={attachments}
              setAttachments={setAttachments}
              messages={messages}
              setMessages={setMessages}
              append={(message) => {
                sendMessage(message.content);
              }}
            />
          )}
        </form>
      </div>

      <Block
        chatId={id}
        input={input}
        setInput={setInput}
        handleSubmit={handleSubmit}
        isLoading={isLoading}
        stop={stop}
        attachments={attachments}
        setAttachments={setAttachments}
        append={(message) => sendMessage(message.content)}
        messages={messages}
        setMessages={setMessages}
        reload={reload}
        votes={votes}
        isReadonly={isReadonly}
      />
    </>
  );
}
