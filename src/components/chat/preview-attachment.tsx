"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Dialog, DialogContent, DialogTitle } from "@haive/ui"
import { LoaderIcon, FileIcon, XCircle } from "lucide-react";
import type { Attachment } from "ai";
import { Button } from "@haive/ui"

interface PreviewAttachmentProps {
  attachment: Attachment & {
    contentType?: string;
    size?: number;
    file?: File; // Original file for preview before upload
  };
  isUploading?: boolean;
  onRemove?: () => void;
}

export function PreviewAttachment({
  attachment,
  isUploading = false,
  onRemove,
}: PreviewAttachmentProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [jsonContent, setJsonContent] = useState<string>("");

  const { name = "", file, contentType = "" } = attachment;

  // Format file size
  const formatFileSize = (bytes: number): string => {
    if (!bytes) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  };

  // Get file URL (either from uploaded URL or local file)
  const getFileUrl = (): string => {
    if (attachment.url) return attachment.url;
    return file ? URL.createObjectURL(file) : "";
  };

  // Helper to determine content type
  const getPreviewType = () => {
    if (!contentType) return "file";
    if (contentType.startsWith("image/")) return "image";
    if (contentType.includes("pdf")) return "pdf";
    if (contentType.includes("json")) return "json";
    return "file";
  };

  const previewType = getPreviewType();

  // Load JSON content if needed
  useEffect(() => {
    if (previewType === "json" && file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const content = JSON.parse(e.target?.result as string);
          setJsonContent(JSON.stringify(content, null, 2));
        } catch (error) {
          setJsonContent("Invalid JSON file");
        }
      };
      reader.readAsText(file);
    }
  }, [file, previewType]);

  const renderPreview = () => {
    if (isUploading) {
      return (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100/50">
          <LoaderIcon className="w-6 h-6 animate-spin text-gray-500" />
        </div>
      );
    }

    switch (previewType) {
      case "image":
        if (imageError) {
          return <FileIcon className="w-8 h-8 text-gray-400" />;
        }
        return (
          <div className="relative w-full h-full">
            <Image
              src={getFileUrl()}
              alt={name}
              fill
              className="object-cover rounded-md"
              onError={() => setImageError(true)}
            />
          </div>
        );
      case "json":
        return (
          <div className="flex items-center justify-center">
            <FileIcon className="w-8 h-8 text-blue-500" />
          </div>
        );
      case "pdf":
        return (
          <div className="flex items-center justify-center">
            <FileIcon className="w-8 h-8 text-red-500" />
          </div>
        );
      default:
        return (
          <div className="flex items-center justify-center">
            <FileIcon className="w-8 h-8 text-gray-400" />
          </div>
        );
    }
  };

  const renderDetailedPreview = () => {
    switch (previewType) {
      case "image":
        return (
          <div className="relative w-full" style={{ height: "60vh" }}>
            <Image
              src={getFileUrl()}
              alt={name}
              fill
              className="object-contain"
              onError={() => setImageError(true)}
            />
          </div>
        );
      case "json":
        return (
          <pre className="bg-gray-50 p-4 rounded-md overflow-auto max-h-[60vh]">
            <code className="text-sm">{jsonContent}</code>
          </pre>
        );
      case "pdf":
        return (
          <iframe src={getFileUrl()} className="w-full h-[60vh]" title={name} />
        );
      default:
        return (
          <div className="flex flex-col items-center justify-center p-8">
            <FileIcon className="w-16 h-16 text-gray-400 mb-4" />
            <p className="text-lg font-medium">{name}</p>
            {attachment.size && (
              <p className="text-sm text-gray-500">
                {formatFileSize(attachment.size)}
              </p>
            )}
          </div>
        );
    }
  };

  return (
    <>
      <div className="group relative">
        <div
          className="w-20 h-20 border rounded-md overflow-hidden bg-gray-50 relative cursor-pointer"
          onClick={() => !isUploading && setIsDialogOpen(true)}
        >
          {renderPreview()}
          {/* File info overlay */}
          <div className="absolute inset-x-0 bottom-0 bg-black/50 text-white p-1 space-y-0.5">
            <div className="text-[10px] truncate">{name}</div>
            {attachment.size && (
              <div className="text-[8px] opacity-75">
                {formatFileSize(attachment.size)}
              </div>
            )}
          </div>

          {/* Remove button */}
          {onRemove && !isUploading && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemove();
              }}
              className="absolute -top-2 -right-2 bg-white rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <XCircle className="w-5 h-5 text-gray-500 hover:text-red-500" />
            </button>
          )}
        </div>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl w-full p-6">
          <DialogTitle className="flex items-center justify-between text-xl font-semibold mb-4">
            <span className="truncate">{name}</span>
            <span className="text-sm font-normal text-gray-500">
              {attachment.size && formatFileSize(attachment.size)}
            </span>
          </DialogTitle>
          {renderDetailedPreview()}
          <div className="mt-4 flex justify-end">
            {!isUploading && getFileUrl() && (
              <Button
                variant="outline"
                onClick={() => window.open(getFileUrl(), "_blank")}
                className="mr-2"
              >
                Open
              </Button>
            )}
            <Button onClick={() => setIsDialogOpen(false)}>Close</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
