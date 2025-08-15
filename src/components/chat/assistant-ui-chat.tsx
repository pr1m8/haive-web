"use client";

import { useState, useEffect } from "react";
import { AssistantRuntimeProvider } from "@assistant-ui/react";
import { useVercelUseChatRuntime } from "@assistant-ui/react-ai-sdk";
import { useChat } from "ai/react";
import { ThreadPrimitive, ComposerPrimitive, MessagePrimitive } from "@assistant-ui/react";
import { createClient } from "@/utils/supabase/client";
import { cn } from "@haive/ui/lib/utils";
import { Send, Sparkles, Settings, Brain, ExternalLink, Terminal, MessageSquare, Copy, Share, Check, MoreHorizontal, Clock, MoreVertical, Paperclip, X, FileText, Image, File } from "lucide-react";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { Button } from "@haive/ui"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@haive/ui"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@haive/ui"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@haive/ui"
import { toast } from "sonner";
import { models } from "@/lib/ai/models";
import { chatLogger } from "@/lib/utils/logger";

// Import kibo-ui components
import { AIConversation, AIConversationContent, AIConversationScrollButton } from "@haive/ui"
import { AIMessage, AIMessageContent, AIMessageAvatar } from "@haive/ui"
import { AIInput, AIInputTextarea, AIInputSubmit } from "@haive/ui"

// Import AI Suggestions
import { AISuggestions, AISuggestion } from "@haive/ui"
// Import API Tester
import { ApiTesterTab } from "./api-tester-tab";
// Import Error Boundary
import { ChatErrorBoundary } from "./chat-error-boundary";
// Import Code Block
import { CodeBlock } from "./code-block";

interface AssistantUIChatProps {
  threadId: string;
  className?: string;
}

export function AssistantUIChat({ threadId, className }: AssistantUIChatProps) {
  const [selectedModel, setSelectedModel] = useState(models[0]);
  const [showSettings, setShowSettings] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);

  // Use Vercel AI SDK with useChat hook
  const chat = useChat({
    api: "/api/chat",
    id: threadId,
    body: {
      model: selectedModel.id,
      threadId: threadId,
    },
    onFinish: async (message) => {
      chatLogger.debug("Message completed", "chat", { messageId: message.id, threadId });
      setIsTyping(false);
    },
    onError: (error) => {
      chatLogger.error("Chat error occurred", "chat", { error, threadId });
      setIsTyping(false);
    },
    onResponse: (response) => {
      chatLogger.debug("Response received", "chat", { status: response.status, threadId });
    },
  });

  // Add logging when message is submitted
  const originalSubmit = chat.handleSubmit;
  chat.handleSubmit = (e) => {
    chatLogger.debug("Submitting message", "submit", { 
      model: selectedModel.id, 
      threadId,
      messageCount: chat.messages.length 
    });
    setIsTyping(true);
    return originalSubmit(e);
  };

  // Create runtime from useChat
  const runtime = useVercelUseChatRuntime(chat);

  // Log messages when they change (development only)
  useEffect(() => {
    if (process.env.NODE_ENV === 'development' && chat.messages.length > 0) {
      chatLogger.debug("Messages updated", "messages", { 
        count: chat.messages.length, 
        isLoading: chat.isLoading,
        threadId 
      });
    }
  }, [chat.messages, chat.isLoading, threadId]);


  return (
    <div className={cn("h-full flex flex-col", className)}>
      <ChatErrorBoundary>
        <AssistantRuntimeProvider runtime={runtime}>
          <ThreadPrimitive.Root className="h-full flex flex-col">
            
            {/* Chat Messages Area */}
            <ThreadPrimitive.Viewport className="flex-1 overflow-y-auto px-2 sm:px-4 py-4 sm:py-6">
                    <div className="max-w-4xl mx-auto">
                      
                      {/* Welcome Message */}
                      <ThreadPrimitive.Empty>
                        <div className="pt-4 sm:pt-8 pb-4">
                          <div className="text-center px-4">
                            <div className="w-10 sm:w-12 h-10 sm:h-12 mx-auto mb-4 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center" role="img" aria-label="AI assistant icon">
                              <Sparkles className="h-5 sm:h-6 w-5 sm:w-6 text-white" aria-hidden="true" />
                            </div>
                            <h3 className="text-lg sm:text-xl font-semibold mb-2">Start a Conversation</h3>
                            <p className="text-muted-foreground text-sm mb-4 max-w-sm sm:max-w-md mx-auto">
                              Ask me anything! I'm here to help with coding, questions, creative tasks, and more.
                            </p>
                            
                            {/* AI Suggestions */}
                            <AISuggestions className="justify-center max-w-2xl mx-auto animate-in fade-in-50 duration-500" role="list" aria-label="Conversation starters">
                              <AISuggestion
                                onClick={() => {
                                  const input = document.querySelector('textarea[placeholder="Type a message..."]') as HTMLTextAreaElement;
                                  if (input) {
                                    input.value = "Help me write a function to sort an array";
                                    input.dispatchEvent(new Event('input', { bubbles: true }));
                                  }
                                }}
                              >
                                Help me write code
                              </AISuggestion>
                              <AISuggestion
                                onClick={() => {
                                  const input = document.querySelector('textarea[placeholder="Type a message..."]') as HTMLTextAreaElement;
                                  if (input) {
                                    input.value = "Explain how React hooks work";
                                    input.dispatchEvent(new Event('input', { bubbles: true }));
                                  }
                                }}
                              >
                                Explain a concept
                              </AISuggestion>
                              <AISuggestion
                                onClick={() => {
                                  const input = document.querySelector('textarea[placeholder="Type a message..."]') as HTMLTextAreaElement;
                                  if (input) {
                                    input.value = "Debug this error: ";
                                    input.dispatchEvent(new Event('input', { bubbles: true }));
                                    input.focus();
                                  }
                                }}
                              >
                                Debug an issue
                              </AISuggestion>
                              <AISuggestion
                                onClick={() => {
                                  const input = document.querySelector('textarea[placeholder="Type a message..."]') as HTMLTextAreaElement;
                                  if (input) {
                                    input.value = "Review my code and suggest improvements";
                                    input.dispatchEvent(new Event('input', { bubbles: true }));
                                  }
                                }}
                              >
                                Review my code
                              </AISuggestion>
                            </AISuggestions>
                          </div>
                        </div>
                      </ThreadPrimitive.Empty>

                      {/* Messages with Kibo UI */}
                      <div className="space-y-6 py-6" role="log" aria-live="polite" aria-label="Chat conversation">
                        <ThreadPrimitive.Messages
                          components={{
                            UserMessage: UserMessageComponent,
                            AssistantMessage: AssistantMessageComponent
                          }}
                        />
                        
                        {/* Show typing indicator when AI is responding */}
                        {isTyping && <TypingIndicator />}
                      </div>
                    </div>
              </ThreadPrimitive.Viewport>

              {/* Input Area - Fixed to bottom */}
              <div className="shrink-0 border-t bg-background/95 backdrop-blur-sm p-2 sm:p-4">
                <div className="max-w-4xl mx-auto space-y-2">
                  {/* Model Selection */}
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Select
                      value={selectedModel.id}
                      onValueChange={(value) => {
                        const model = models.find(m => m.id === value);
                        if (model) setSelectedModel(model);
                      }}
                    >
                      <SelectTrigger className="w-fit h-7 text-xs border-0 bg-transparent px-2">
                        <div className="flex items-center gap-2">
                          <Brain className="h-3 w-3" />
                          <SelectValue />
                        </div>
                      </SelectTrigger>
                      <SelectContent>
                        {models.filter(m => m.isActive).map((model) => (
                          <SelectItem key={model.id} value={model.id}>
                            <div className="flex items-center justify-between w-full">
                              <span>{model.label}</span>
                              <span className="text-xs text-muted-foreground ml-2">
                                {model.provider}
                              </span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {/* Attached Files Preview */}
                  {attachedFiles.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-2">
                      {attachedFiles.map((file, index) => (
                        <div key={index} className="flex items-center gap-2 bg-muted/50 border rounded-md px-3 py-1.5 text-sm">
                          {file.type.startsWith('image/') ? (
                            <Image className="h-4 w-4 text-muted-foreground" />
                          ) : (
                            <FileText className="h-4 w-4 text-muted-foreground" />
                          )}
                          <span className="max-w-[200px] truncate">{file.name}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-4 w-4 p-0"
                            onClick={() => setAttachedFiles(files => files.filter((_, i) => i !== index))}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  <ComposerPrimitive.Root>
                    <div className="flex items-end gap-2 bg-muted/50 border border-border/50 rounded-lg p-3 focus-within:border-primary/50">
                      {/* File Upload Button */}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 hover:scale-110 transition-transform duration-200"
                        onClick={() => {
                          const input = document.createElement('input');
                          input.type = 'file';
                          input.multiple = true;
                          input.accept = 'image/*,.pdf,.txt,.doc,.docx,.md';
                          input.onchange = (e) => {
                            const files = Array.from((e.target as HTMLInputElement).files || []);
                            setAttachedFiles(prev => [...prev, ...files]);
                          };
                          input.click();
                        }}
                        aria-label="Attach files"
                        title="Attach files to your message"
                      >
                        <Paperclip className="h-4 w-4 transition-colors duration-200" aria-hidden="true" />
                      </Button>
                      
                      <ComposerPrimitive.Input
                        placeholder="Type a message..."
                        className="flex-1 bg-transparent border-0 text-foreground placeholder-muted-foreground focus:ring-0 focus:outline-none resize-none min-h-[24px] max-h-32"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            const form = e.currentTarget.closest('form');
                            if (form) {
                              form.requestSubmit();
                            }
                          }
                        }}
                      />
                      <ComposerPrimitive.Send 
                        className="text-primary hover:text-primary/80 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-110 transition-all duration-200 focus:ring-2 focus:ring-primary/20 rounded-sm"
                        aria-label="Send message"
                        title="Send message (Enter)"
                      >
                        <Send className="h-4 w-4 transition-transform duration-200" aria-hidden="true" />
                      </ComposerPrimitive.Send>
                    </div>
                  </ComposerPrimitive.Root>
                </div>
              </div>
            </ThreadPrimitive.Root>
        </AssistantRuntimeProvider>
      </ChatErrorBoundary>
    </div>
  );
}

// Typing Indicator Component
const TypingIndicator = () => {
  return (
    <div className="flex items-center gap-2 text-muted-foreground text-sm mb-4 animate-in slide-in-from-left-5 duration-300" role="status" aria-live="polite">
      <div className="flex gap-1" aria-hidden="true">
        <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{animationDelay: '0s'}}></div>
        <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
        <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
      </div>
      <span className="animate-pulse">AI is typing...</span>
    </div>
  );
};

// Message Timestamp Component
const MessageTimestamp = () => {
  const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return (
    <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center gap-1 text-xs text-muted-foreground mb-1">
      <Clock className="h-3 w-3" aria-hidden="true" />
      <time dateTime={new Date().toISOString()} aria-label={`Message sent at ${timestamp}`}>
        {timestamp}
      </time>
    </div>
  );
};

// Message Actions Component
const MessageActions = ({ content, isUser }: { content: string; isUser: boolean }) => {
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(content);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      toast.success("Message copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error("Failed to copy message");
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Chat Message',
          text: content,
        });
      } catch (error) {
        // Fallback to copy
        handleCopy();
      }
    } else {
      // Fallback to copy
      handleCopy();
      toast.success("Message copied (share not supported)");
    }
  };

  return (
    <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center gap-1 mt-1">
      <Button
        variant="ghost"
        size="sm"
        className="h-6 px-2 text-xs hover:bg-muted/80 transition-all duration-200 hover:scale-105"
        onClick={handleCopy}
        aria-label={copied ? "Message copied to clipboard" : "Copy message to clipboard"}
      >
        {copied ? (
          <Check className="h-3 w-3 text-green-600 animate-in zoom-in-50 duration-200" aria-hidden="true" />
        ) : (
          <Copy className="h-3 w-3 transition-colors duration-200" aria-hidden="true" />
        )}
        <span className="ml-1 transition-colors duration-200">{copied ? "Copied" : "Copy"}</span>
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="h-6 px-2 text-xs hover:bg-muted/80 transition-all duration-200 hover:scale-105"
        onClick={handleShare}
        aria-label="Share message"
      >
        <Share className="h-3 w-3 transition-transform duration-200 hover:rotate-12" aria-hidden="true" />
        <span className="ml-1 transition-colors duration-200">Share</span>
      </Button>
      {!isUser && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-6 px-2 hover:bg-muted/80 transition-all duration-200 hover:scale-105" aria-label="More message options">
              <MoreHorizontal className="h-3 w-3 transition-transform duration-200 hover:rotate-90" aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-32">
            <DropdownMenuItem onClick={() => toast.info("Regenerate coming soon...")}>
              Regenerate
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => toast.info("Edit coming soon...")}>
              Edit
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
};

// Custom User Message with Kibo UI and Actions
const UserMessageComponent = () => {
  return (
    <MessagePrimitive.Root>
      <AIMessage from="user" className="mb-4 group">
        <AIMessageAvatar name="User" />
        <div className="flex flex-col">
          <MessageTimestamp />
          <AIMessageContent className="bg-primary text-primary-foreground">
            <MessagePrimitive.Content>
              {(content) => (
                <ReactMarkdown 
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[rehypeHighlight]}
                  className="prose prose-sm prose-invert max-w-none"
                  components={{
                    code({ node, inline, className, children, ...props }) {
                      const match = /language-(\w+)/.exec(className || '');
                      return !inline && match ? (
                        <CodeBlock language={match[1]}>
                          {String(children).replace(/\n$/, '')}
                        </CodeBlock>
                      ) : (
                        <code className={className} {...props}>
                          {children}
                        </code>
                      );
                    }
                  }}
                >
                  {content as string}
                </ReactMarkdown>
              )}
            </MessagePrimitive.Content>
          </AIMessageContent>
          <MessagePrimitive.Content>
            {(content) => (
              <MessageActions content={content as string} isUser={true} />
            )}
          </MessagePrimitive.Content>
        </div>
      </AIMessage>
    </MessagePrimitive.Root>
  );
};

// Custom Assistant Message with Kibo UI and Actions
const AssistantMessageComponent = () => {
  return (
    <MessagePrimitive.Root>
      <AIMessage from="assistant" className="mb-6 group">
        <AIMessageAvatar name="AI" />
        <div className="flex flex-col">
          <MessageTimestamp />
          <AIMessageContent className="bg-muted border border-border/50">
            <MessagePrimitive.Content>
              {(content) => (
                <ReactMarkdown 
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[rehypeHighlight]}
                  className="prose prose-sm max-w-none"
                  components={{
                    code({ node, inline, className, children, ...props }) {
                      const match = /language-(\w+)/.exec(className || '');
                      return !inline && match ? (
                        <CodeBlock language={match[1]}>
                          {String(children).replace(/\n$/, '')}
                        </CodeBlock>
                      ) : (
                        <code className={className} {...props}>
                          {children}
                        </code>
                      );
                    }
                  }}
                >
                  {content as string}
                </ReactMarkdown>
              )}
            </MessagePrimitive.Content>
          </AIMessageContent>
          <MessagePrimitive.Content>
            {(content) => (
              <MessageActions content={content as string} isUser={false} />
            )}
          </MessagePrimitive.Content>
        </div>
      </AIMessage>
    </MessagePrimitive.Root>
  );
};