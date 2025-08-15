declare module "ai" {
  export interface Annotation {
    name: string;
    value: string;
  }

  export interface Message {
    id: string;
    role: "user" | "assistant" | "system";
    content: string;
    createdAt?: Date;
    annotations?: Annotation[];
  }

  export interface UIMessage extends Message {
    display?: boolean;
  }

  export interface CoreAssistantMessage {
    role: "assistant";
    content: string;
    createdAt?: Date;
  }

  export interface CoreToolMessage {
    role: "tool";
    content: string;
    tool_call_id: string;
    createdAt?: Date;
  }

  export interface Attachment {
    name?: string;
    type: string;
    content: string | Blob | File;
  }
  
  export interface GenerateTextOptions {
    model: any;
    system?: string;
    prompt: string;
    temperature?: number;
    maxTokens?: number;
  }

  export function generateText(options: GenerateTextOptions): Promise<{ text: string }>;
}
