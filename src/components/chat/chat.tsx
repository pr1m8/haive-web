"use client";
import { useCallback, useEffect, useState } from "react";
import type { Attachment, Message } from "ai";
import useSWR, { useSWRConfig } from "swr";
import { ChatHeader } from "@/components/chat/chat-header";
import { Block } from "./block";
import { MultimodalInput } from "./multimodal-input";
import { Messages } from "./messages";
import type { VisibilityType } from "./visibility-selector";
import { useBlockSelector } from "@/hooks/chat/use-block";
import { fetcher } from "@/lib/chat/utils";
import type { Vote } from "@/lib/chat/db/schema_dep";
import { PromptSuggestions } from "@/components/chat/prompt-suggestions";
import { toast } from "sonner";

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
  const [messages, setMessages] = useState<Array<Message>>(initialMessages);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [ws, setWs] = useState<WebSocket | null>(null);
  const { mutate } = useSWRConfig();
  const { data: votes } = useSWR<Array<Vote>>(
    `/api/chat/vote?chatId=${id}`,
    fetcher,
  );
  const [attachments, setAttachments] = useState<Array<Attachment>>([]);
  const isBlockVisible = useBlockSelector((state) => state.isVisible);

  useEffect(() => {
    // Load messages from Supabase when component mounts
    const loadMessages = async () => {
      try {
        // This would be replaced with actual Supabase service call
        // For now, we'll still use the websocket for streaming
        const websocket = new WebSocket(`ws://192.168.2.13:8000/ws/chat/${id}`);

        websocket.onopen = () => {
          if (initialMessages.length > 0) {
            websocket.send(
              JSON.stringify({ type: "init", messages: initialMessages }),
            );
          }
        };

        websocket.onmessage = (event) => {
          const data = JSON.parse(event.data);
          switch (data.type) {
            case "message":
              setMessages((prev) => [...prev, data]);
              setIsLoading(false);
              // Here we would save the message to Supabase
              saveMessageToSupabase(data);
              break;
            case "tool_call":
              const toolMessage = {
                id: data.id,
                role: "assistant",
                content: data.content,
              };
              setMessages((prev) => [...prev, toolMessage]);
              // Save tool call message to Supabase
              saveMessageToSupabase(toolMessage);
              break;
            case "checkpoint":
              mutate("/api/history");
              break;
          }
        };

        setWs(websocket);
        return () => websocket.close();
      } catch (error) {
        console.error("Error loading messages:", error);
      }
    };

    loadMessages();
  }, [id, initialMessages, mutate]);

  // Function to save messages to Supabase
  const saveMessageToSupabase = async (message: Message) => {
    // This would be implemented with actual Supabase service
    // For now, it's just a placeholder
    console.log("Saving message to Supabase:", message);
  };

  const sendMessage = useCallback(async () => {
    if (!input.trim() || !ws) return;

    // Create user message object
    const userMessage = {
      role: "user",
      content: input,
      id: Date.now().toString(),
    };

    setIsLoading(true);
    setMessages((prev) => [...prev, userMessage]);

    // Save user message to Supabase
    saveMessageToSupabase(userMessage);

    // Send message to websocket for processing
    ws.send(input);
    setInput("");
  }, [input, ws]);

  const handleSubmit = useCallback(
    (e?: React.FormEvent) => {
      e?.preventDefault?.();
      sendMessage();
    },
    [sendMessage],
  );

  const stop = useCallback(() => {
    ws?.send(JSON.stringify({ type: "stop" }));
    setIsLoading(false);
  }, [ws]);

  const reload = useCallback(async () => {
    ws?.send(JSON.stringify({ type: "reload" }));
    return null;
  }, [ws]);

  const inputProps = {
    input,
    setInput,
    attachments,
    setAttachments,
    chatId: id,
    messages,
  };

  const blockProps = {
    input,
    setInput,
    attachments,
    setAttachments,
    messages,
    setMessages,
    isVisible: isBlockVisible,
    chatId: id,
  };

  return (
    <>
      <div className="flex flex-col min-w-0 h-dvh bg-background">
        <ChatHeader
          chatId={id}
          selectedModelId={selectedModelId}
          selectedVisibilityType={selectedVisibilityType}
          isReadonly={isReadonly}
        />
        {messages.length === 0 && (
          <PromptSuggestions
            label="Try one of these prompts!"
            append={(message) => {
              toast(`Clicked on "${message.content}"`);
            }}
            suggestions={[
              "What is the capital of France?",
              "Who won the 2022 FIFA World Cup?",
              "Give me a vegan lasagna recipe for 3 people.",
            ]}
          />
        )}
        <Messages
          chatId={id}
          isLoading={isLoading}
          votes={votes}
          messages={messages}
          setMessages={setMessages}
          reload={reload}
          isReadonly={isReadonly}
          isBlockVisible={isBlockVisible}
        />
        <form
          onSubmit={handleSubmit}
          className="flex mx-auto px-4 bg-background pb-4 md:pb-6 gap-2 w-full md:max-w-3xl"
        >
          {!isReadonly && (
            <MultimodalInput
              {...inputProps}
              handleSubmit={handleSubmit}
              isLoading={isLoading}
              stop={stop}
            />
          )}
        </form>
      </div>
      <Block
        {...blockProps}
        handleSubmit={handleSubmit}
        isLoading={isLoading}
        stop={stop}
        reload={reload}
        votes={votes}
      />
    </>
  );
}
