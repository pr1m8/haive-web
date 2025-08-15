"use client";
import React, {
  useRef,
  useEffect,
  useState,
  useCallback,
  memo,
  type ChangeEvent,
  type Dispatch,
  type SetStateAction,
} from "react";
import type {
  Attachment,
  ChatRequestOptions,
  CreateMessage,
  Message,
} from "ai";
import { useLocalStorage, useWindowSize } from "usehooks-ts";
import { toast } from "sonner";
import cx from "classnames";
import equal from "fast-deep-equal";

import { Button } from "@haive/ui"
import { Textarea } from "@haive/ui"
import { SuggestedActions } from "./suggested-actions";
import { PreviewAttachment } from "./preview-attachment";
import { ArrowUpIcon, PaperclipIcon, StopIcon } from "./icons";
import { sanitizeUIMessages } from "@/lib/chat/utils";

interface MultimodalInputProps {
  chatId: string;
  input: string;
  setInput: (value: string) => void;
  isLoading: boolean;
  stop: () => void;
  attachments?: Array<Attachment>;
  setAttachments: Dispatch<SetStateAction<Array<Attachment>>>;
  messages?: Array<Message>;
  setMessages?: Dispatch<SetStateAction<Array<Message>>>;
  append?: (
    message: Message | CreateMessage,
    chatRequestOptions?: ChatRequestOptions,
  ) => Promise<string | null | undefined>;
  handleSubmit: (
    event?: { preventDefault?: () => void },
    chatRequestOptions?: ChatRequestOptions,
  ) => void;
  className?: string;
}

function PureMultimodalInput({
  chatId,
  input,
  setInput,
  isLoading,
  stop,
  attachments = [], // Provide default empty array
  setAttachments,
  messages = [], // Provide default empty array
  setMessages = () => {}, // Provide default noop function
  append,
  handleSubmit,
  className,
}: MultimodalInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { width } = useWindowSize();
  const [uploadQueue, setUploadQueue] = useState<Array<string>>([]);
  const [localStorageInput, setLocalStorageInput] = useLocalStorage(
    "input",
    "",
  );

  // Handle file upload
  const uploadFile = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/chat/files/upload", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        return {
          url: data.fileUrl,
          name: data.filename,
          contentType: data.contentType,
          size: data.size,
        };
      }

      const { error } = await response.json();
      toast.error(error || "Failed to upload file");
    } catch (error) {
      toast.error("Failed to upload file, please try again!");
    }
  };
  const formatBytes = (bytes: number, decimals = 2) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ["Bytes", "KB", "MB", "GB", "TB"];

    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
  };

  const handleFileChange = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(event.target?.files || []);

      // Create preview attachments without uploading
      const newAttachments = files.map((file) => ({
        name: file.name,
        contentType: file.type,
        displaySize: formatBytes(file.size),
        file, // Keep reference to the original file
      }));

      setAttachments((prev) => [...prev, ...newAttachments]);
    },
    [],
  );

  // Add a remove attachment function
  const removeAttachment = useCallback((index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  }, []);

  // Update the submitForm function to handle file uploads
  const submitForm = useCallback(async () => {
    setIsLoading(true);
    const uploadedAttachments = [];

    try {
      // Upload all files first
      for (const attachment of attachments) {
        if (attachment.file) {
          const formData = new FormData();
          formData.append("file", attachment.file);

          const response = await fetch("/api/chat/files/upload", {
            method: "POST",
            body: formData,
          });

          if (!response.ok) {
            throw new Error(`Failed to upload ${attachment.name}`);
          }

          const data = await response.json();
          uploadedAttachments.push({
            name: data.filename,
            url: data.fileUrl,
            contentType: data.contentType,
            size: data.size,
          });
        }
      }

      // Send message with uploaded attachments
      window.history.replaceState({}, "", `/chat/${chatId}`);
      handleSubmit(undefined, {
        experimental_attachments: uploadedAttachments,
      });

      // Clear attachments and input
      setAttachments([]);
      setLocalStorageInput("");
      resetHeight();

      if (width && width > 768) {
        textareaRef.current?.focus();
      }
    } catch (error) {
      toast.error("Failed to upload one or more files");
      console.error("Upload error:", error);
    } finally {
      setIsLoading(false);
    }
  }, [attachments, handleSubmit, chatId, setLocalStorageInput, width]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        if (isLoading) {
          toast.error("Please wait for the model to finish its response!");
        } else {
          submitForm();
        }
      }
    },
    [isLoading, submitForm],
  );

  const adjustTextareaHeight = useCallback(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight + 2}px`;
    }
  }, []);

  useEffect(() => {
    adjustTextareaHeight();
  }, [input, adjustTextareaHeight]);

  // Render helper for attachment previews
  const renderAttachments = useCallback(() => {
    if (!attachments?.length && !uploadQueue.length) return null;

    return (
      <div className="flex flex-row gap-2 overflow-x-scroll items-end">
        {attachments.map((attachment, index) => (
          <PreviewAttachment
            key={attachment.url || index}
            attachment={attachment}
          />
        ))}
        {uploadQueue.map((filename, index) => (
          <PreviewAttachment
            key={`upload-${index}`}
            attachment={{ url: "", name: filename, contentType: "" }}
            isUploading={true}
          />
        ))}
      </div>
    );
  }, [attachments, uploadQueue]);

  return (
    <div className="relative w-full flex flex-col gap-4">
      {append &&
        messages.length === 0 &&
        attachments.length === 0 &&
        uploadQueue.length === 0 && (
          <SuggestedActions append={append} chatId={chatId} />
        )}

      <input
        type="file"
        className="fixed -top-4 -left-4 size-0.5 opacity-0 pointer-events-none"
        ref={fileInputRef}
        multiple
        onChange={handleFileChange}
        tabIndex={-1}
      />

      {renderAttachments()}

      <Textarea
        ref={textareaRef}
        value={input}
        onChange={(e) => {
          setInput(e.target.value);
          adjustTextareaHeight();
        }}
        onKeyDown={handleKeyDown}
        placeholder="Send a message..."
        className={cx(
          "min-h-[24px] max-h-[calc(75dvh)] overflow-hidden resize-none rounded-2xl !text-base bg-muted pb-10 dark:border-zinc-700",
          className,
        )}
        rows={2}
        autoFocus
      />

      <div className="absolute bottom-0 p-2 w-fit flex flex-row justify-start">
        <AttachmentsButton fileInputRef={fileInputRef} isLoading={isLoading} />
      </div>

      <div className="absolute bottom-0 right-0 p-2 w-fit flex flex-row justify-end">
        {isLoading ? (
          <StopButton stop={stop} setMessages={setMessages} />
        ) : (
          <SendButton
            input={input}
            submitForm={submitForm}
            uploadQueue={uploadQueue}
          />
        )}
      </div>
    </div>
  );
}

const AttachmentsButton = memo(
  ({
    fileInputRef,
    isLoading,
  }: {
    fileInputRef: RefObject<HTMLInputElement>;
    isLoading: boolean;
  }) => (
    <Button
      className="rounded-md rounded-bl-lg p-[7px] h-fit dark:border-zinc-700 hover:dark:bg-zinc-900 hover:bg-zinc-200"
      onClick={(e) => {
        e.preventDefault();
        fileInputRef.current?.click();
      }}
      disabled={isLoading}
      variant="ghost"
    >
      <PaperclipIcon size={14} />
    </Button>
  ),
);

const StopButton = memo(
  ({
    stop,
    setMessages,
  }: {
    stop: () => void;
    setMessages: Dispatch<SetStateAction<Message[]>>;
  }) => (
    <Button
      className="rounded-full p-1.5 h-fit border dark:border-zinc-600"
      onClick={(e) => {
        e.preventDefault();
        stop();
        setMessages((messages) => sanitizeUIMessages(messages));
      }}
    >
      <StopIcon size={14} />
    </Button>
  ),
);

const SendButton = memo(
  ({ submitForm, input, uploadQueue }) => (
    <Button
      className="rounded-full p-1.5 h-fit border dark:border-zinc-600"
      onClick={(e) => {
        e.preventDefault();
        submitForm();
      }}
      disabled={input.length === 0 || uploadQueue.length > 0}
    >
      <ArrowUpIcon size={14} />
    </Button>
  ),
  (prevProps, nextProps) => {
    if (prevProps.uploadQueue.length !== nextProps.uploadQueue.length)
      return false;
    if (prevProps.input !== nextProps.input) return false;
    return true;
  },
);

export const MultimodalInput = memo(
  PureMultimodalInput,
  (prevProps, nextProps) => {
    if (prevProps.input !== nextProps.input) return false;
    if (prevProps.isLoading !== nextProps.isLoading) return false;
    if (!equal(prevProps.attachments, nextProps.attachments)) return false;
    return true;
  },
);
