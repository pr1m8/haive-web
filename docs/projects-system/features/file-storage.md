# File Storage and Upload System

## Overview
Comprehensive file storage system for project knowledge bases using Supabase Storage with TypeScript integration.

## Supabase Storage Setup

### 1. Create Storage Buckets
```sql
-- Create main project files bucket (private)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types) 
VALUES (
  'project-files', 
  'project-files', 
  false, 
  52428800, -- 50MB limit
  ARRAY['image/*', 'application/pdf', 'text/*', 'application/vnd.openxmlformats-officedocument.*']
);

-- Create public assets bucket for shared resources
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'project-assets',
  'project-assets', 
  true,
  10485760, -- 10MB limit  
  ARRAY['image/*', 'video/*', 'audio/*']
);

-- Create temporary uploads bucket for processing
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'temp-uploads',
  'temp-uploads',
  false,
  104857600, -- 100MB limit
  ARRAY['*/*'] -- Allow all types for processing
);
```

### 2. Row-Level Security (RLS) Policies

#### Project Files Bucket (Private)
```sql
-- Enable RLS on storage.objects
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Users can upload files to their projects
CREATE POLICY "Users can upload to their projects" 
ON storage.objects 
FOR INSERT TO authenticated 
WITH CHECK (
  bucket_id = 'project-files' AND 
  -- Path format: project-id/user-id/filename
  EXISTS (
    SELECT 1 FROM projects.entities p
    WHERE p.id::text = (string_to_array(name, '/'))[1]
    AND p.owned_by = auth.uid()
  )
);

-- Users can view files from projects they have access to
CREATE POLICY "Users can view accessible project files" 
ON storage.objects 
FOR SELECT TO authenticated 
USING (
  bucket_id = 'project-files' AND 
  EXISTS (
    SELECT 1 FROM projects.entities p
    WHERE p.id::text = (string_to_array(name, '/'))[1]
    AND (
      p.owned_by = auth.uid() OR
      p.visibility = 'public' OR
      EXISTS (
        SELECT 1 FROM projects.team_access ta
        JOIN public.team_members tm ON tm.team_id = ta.team_id
        WHERE ta.entity_id = p.id 
        AND tm.user_id = auth.uid()
        AND ta.is_active = true
      )
    )
  )
);

-- Users can delete files from their own projects
CREATE POLICY "Users can delete own project files" 
ON storage.objects 
FOR DELETE TO authenticated 
USING (
  bucket_id = 'project-files' AND 
  EXISTS (
    SELECT 1 FROM projects.entities p
    WHERE p.id::text = (string_to_array(name, '/'))[1]
    AND p.owned_by = auth.uid()
  )
);

-- Users can update files in their own projects
CREATE POLICY "Users can update own project files" 
ON storage.objects 
FOR UPDATE TO authenticated 
USING (
  bucket_id = 'project-files' AND 
  EXISTS (
    SELECT 1 FROM projects.entities p
    WHERE p.id::text = (string_to_array(name, '/'))[1]
    AND p.owned_by = auth.uid()
  )
);
```

#### Public Assets Bucket
```sql
-- Anyone can view public assets
CREATE POLICY "Public assets are viewable by all" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'project-assets');

-- Only authenticated users can upload public assets
CREATE POLICY "Authenticated users can upload public assets" 
ON storage.objects 
FOR INSERT TO authenticated 
WITH CHECK (bucket_id = 'project-assets');

-- Users can only manage their own public assets
CREATE POLICY "Users can manage own public assets" 
ON storage.objects 
FOR ALL TO authenticated 
USING (
  bucket_id = 'project-assets' AND 
  (string_to_array(name, '/'))[1] = auth.uid()::text
);
```

## TypeScript Integration

### 1. File Upload Service
```typescript
// src/lib/projects/services/file-storage.ts

import { createClient } from '@/utils/supabase/client';
import { nanoid } from 'nanoid';

export interface FileUploadOptions {
  projectId: string;
  folder?: string;
  maxSize?: number;
  allowedTypes?: string[];
  generateThumbnail?: boolean;
  extractText?: boolean;
}

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export interface UploadResult {
  id: string;
  path: string;
  publicUrl: string | null;
  metadata: FileMetadata;
}

export interface FileMetadata {
  originalName: string;
  mimeType: string;
  size: number;
  dimensions?: { width: number; height: number };
  duration?: number; // For audio/video
  pageCount?: number; // For PDFs
  extractedText?: string;
  thumbnailPath?: string;
}

class ProjectFileStorage {
  private supabase = createClient();

  async uploadFile(
    file: File,
    options: FileUploadOptions,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<UploadResult> {
    try {
      // Validate file
      this.validateFile(file, options);

      // Generate unique path
      const filePath = this.generateFilePath(file, options);

      // Extract metadata
      const metadata = await this.extractMetadata(file);

      // Upload file with progress tracking
      const { data, error } = await this.uploadWithProgress(
        file, 
        filePath, 
        onProgress
      );

      if (error) throw error;

      // Generate thumbnail if needed
      let thumbnailPath;
      if (options.generateThumbnail && this.isImageOrVideo(file)) {
        thumbnailPath = await this.generateThumbnail(file, filePath);
      }

      // Extract text if needed
      let extractedText;
      if (options.extractText && this.isTextExtractable(file)) {
        extractedText = await this.extractTextFromFile(file);
      }

      // Get public URL if in public bucket
      const publicUrl = await this.getPublicUrl(filePath);

      // Create project knowledge entity
      const knowledgeEntity = await this.createKnowledgeEntity({
        projectId: options.projectId,
        file,
        filePath,
        metadata: {
          ...metadata,
          thumbnailPath,
          extractedText
        }
      });

      return {
        id: knowledgeEntity.id,
        path: filePath,
        publicUrl,
        metadata: {
          ...metadata,
          thumbnailPath,
          extractedText
        }
      };

    } catch (error) {
      console.error('File upload error:', error);
      throw error;
    }
  }

  private validateFile(file: File, options: FileUploadOptions): void {
    // Check file size
    const maxSize = options.maxSize || 50 * 1024 * 1024; // 50MB default
    if (file.size > maxSize) {
      throw new Error(`File size exceeds ${maxSize / 1024 / 1024}MB limit`);
    }

    // Check file type
    if (options.allowedTypes?.length) {
      const isAllowed = options.allowedTypes.some(type => {
        if (type.endsWith('/*')) {
          return file.type.startsWith(type.slice(0, -1));
        }
        return file.type === type;
      });

      if (!isAllowed) {
        throw new Error(`File type ${file.type} not allowed`);
      }
    }
  }

  private generateFilePath(file: File, options: FileUploadOptions): string {
    const fileExt = file.name.split('.').pop() || '';
    const uniqueId = nanoid();
    const timestamp = Date.now();
    
    const folder = options.folder || 'documents';
    return `${options.projectId}/${folder}/${timestamp}-${uniqueId}.${fileExt}`;
  }

  private async uploadWithProgress(
    file: File,
    filePath: string,
    onProgress?: (progress: UploadProgress) => void
  ) {
    // For large files, use TUS resumable upload
    if (file.size > 6 * 1024 * 1024) { // 6MB
      return this.uploadLargeFile(file, filePath, onProgress);
    }

    // Standard upload for smaller files
    return await this.supabase.storage
      .from('project-files')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });
  }

  private async uploadLargeFile(
    file: File,
    filePath: string,
    onProgress?: (progress: UploadProgress) => void
  ) {
    // TODO: Implement TUS resumable upload for large files
    // For now, use standard upload with chunking simulation
    
    const chunkSize = 1024 * 1024; // 1MB chunks
    let uploaded = 0;

    const uploadChunk = async (chunk: Blob, isLast: boolean) => {
      // Simulate progress
      if (onProgress) {
        uploaded += chunk.size;
        onProgress({
          loaded: uploaded,
          total: file.size,
          percentage: Math.round((uploaded / file.size) * 100)
        });
      }
    };

    // For now, just upload normally
    return await this.supabase.storage
      .from('project-files')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });
  }

  private async extractMetadata(file: File): Promise<FileMetadata> {
    const metadata: FileMetadata = {
      originalName: file.name,
      mimeType: file.type,
      size: file.size
    };

    // Extract image dimensions
    if (file.type.startsWith('image/')) {
      metadata.dimensions = await this.getImageDimensions(file);
    }

    // Extract video/audio duration
    if (file.type.startsWith('video/') || file.type.startsWith('audio/')) {
      metadata.duration = await this.getMediaDuration(file);
    }

    // Extract PDF page count
    if (file.type === 'application/pdf') {
      metadata.pageCount = await this.getPdfPageCount(file);
    }

    return metadata;
  }

  private async getImageDimensions(file: File): Promise<{ width: number; height: number }> {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        resolve({ width: img.width, height: img.height });
      };
      img.src = URL.createObjectURL(file);
    });
  }

  private async getMediaDuration(file: File): Promise<number> {
    return new Promise((resolve) => {
      const media = document.createElement(file.type.startsWith('video/') ? 'video' : 'audio');
      media.onloadedmetadata = () => {
        resolve(media.duration);
      };
      media.src = URL.createObjectURL(file);
    });
  }

  private async getPdfPageCount(file: File): Promise<number> {
    // TODO: Implement PDF page counting
    // Could use PDF.js or send to server for processing
    return 1;
  }

  private async generateThumbnail(file: File, originalPath: string): Promise<string> {
    // TODO: Implement thumbnail generation
    // Could use canvas for images or video frame extraction
    return '';
  }

  private async extractTextFromFile(file: File): Promise<string> {
    // TODO: Implement text extraction
    // Could use OCR for images, PDF text extraction, etc.
    return '';
  }

  private isImageOrVideo(file: File): boolean {
    return file.type.startsWith('image/') || file.type.startsWith('video/');
  }

  private isTextExtractable(file: File): boolean {
    return file.type === 'application/pdf' || 
           file.type.startsWith('text/') ||
           file.type.startsWith('image/');
  }

  private async getPublicUrl(filePath: string): Promise<string | null> {
    const { data } = this.supabase.storage
      .from('project-files')
      .getPublicUrl(filePath);
    
    return data.publicUrl;
  }

  private async createKnowledgeEntity({
    projectId,
    file,
    filePath,
    metadata
  }: {
    projectId: string;
    file: File;
    filePath: string;
    metadata: FileMetadata;
  }) {
    const { data, error } = await this.supabase
      .from('entities')
      .insert({
        entity_type: 'document',
        title: file.name,
        description: `Uploaded file: ${file.name}`,
        metadata: {
          file_path: filePath,
          file_name: file.name,
          file_type: file.type,
          file_size: file.size,
          mime_type: file.type,
          knowledge_type: this.getKnowledgeType(file),
          ...metadata
        },
        status: 'active',
        visibility: 'private'
      })
      .select()
      .single();

    if (error) throw error;

    // Create relationship: project contains document
    await this.supabase
      .from('relationships')
      .insert({
        relationship_type: 'contains',
        from_entity_id: projectId,
        to_entity_id: data.id,
        properties: {
          upload_date: new Date().toISOString(),
          auto_created: true
        }
      });

    return data;
  }

  private getKnowledgeType(file: File): string {
    if (file.type.startsWith('image/')) return 'image';
    if (file.type.startsWith('video/')) return 'video';
    if (file.type.startsWith('audio/')) return 'audio';
    if (file.type === 'application/pdf') return 'document';
    if (file.type.startsWith('text/')) return 'document';
    return 'file';
  }

  // File management methods
  async deleteFile(entityId: string): Promise<void> {
    // Get file path from entity
    const { data: entity } = await this.supabase
      .from('entities')
      .select('metadata')
      .eq('id', entityId)
      .single();

    if (!entity?.metadata?.file_path) {
      throw new Error('File path not found');
    }

    // Delete from storage
    const { error } = await this.supabase.storage
      .from('project-files')
      .remove([entity.metadata.file_path]);

    if (error) throw error;

    // Delete entity
    await this.supabase
      .from('entities')
      .delete()
      .eq('id', entityId);
  }

  async getFileUrl(entityId: string): Promise<string> {
    const { data: entity } = await this.supabase
      .from('entities')
      .select('metadata')
      .eq('id', entityId)
      .single();

    if (!entity?.metadata?.file_path) {
      throw new Error('File path not found');
    }

    const { data } = await this.supabase.storage
      .from('project-files')
      .createSignedUrl(entity.metadata.file_path, 3600); // 1 hour expiry

    if (!data?.signedUrl) {
      throw new Error('Could not generate signed URL');
    }

    return data.signedUrl;
  }

  async listProjectFiles(projectId: string): Promise<any[]> {
    const { data, error } = await this.supabase.storage
      .from('project-files')
      .list(`${projectId}/`, {
        limit: 100,
        offset: 0
      });

    if (error) throw error;
    return data || [];
  }
}

export const projectFileStorage = new ProjectFileStorage();
```

### 2. React Hook for File Upload
```typescript
// src/lib/projects/hooks/use-file-upload.ts

import { useState, useCallback } from 'react';
import { projectFileStorage, type FileUploadOptions, type UploadProgress } from '../services/file-storage';

export interface UseFileUploadResult {
  upload: (file: File, options: FileUploadOptions) => Promise<void>;
  progress: UploadProgress | null;
  isUploading: boolean;
  error: string | null;
  reset: () => void;
}

export function useFileUpload(): UseFileUploadResult {
  const [progress, setProgress] = useState<UploadProgress | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upload = useCallback(async (file: File, options: FileUploadOptions) => {
    setIsUploading(true);
    setError(null);
    setProgress(null);

    try {
      await projectFileStorage.uploadFile(file, options, setProgress);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
      throw err;
    } finally {
      setIsUploading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setProgress(null);
    setIsUploading(false);
    setError(null);
  }, []);

  return {
    upload,
    progress,
    isUploading,
    error,
    reset
  };
}
```

### 3. File Upload Component
```typescript
// src/components/projects/FileUpload.tsx

import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, File, X, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useFileUpload } from '@/lib/projects/hooks/use-file-upload';
import { cn } from '@/lib/utils';

interface FileUploadProps {
  projectId: string;
  onUploadComplete?: (result: any) => void;
  maxFiles?: number;
  maxSize?: number;
  allowedTypes?: string[];
  className?: string;
}

export function FileUpload({
  projectId,
  onUploadComplete,
  maxFiles = 10,
  maxSize = 50 * 1024 * 1024, // 50MB
  allowedTypes = ['image/*', 'application/pdf', 'text/*'],
  className
}: FileUploadProps) {
  const { upload, progress, isUploading, error, reset } = useFileUpload();

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    reset();

    for (const file of acceptedFiles) {
      try {
        const result = await upload(file, {
          projectId,
          maxSize,
          allowedTypes,
          generateThumbnail: true,
          extractText: true
        });

        onUploadComplete?.(result);
      } catch (error) {
        console.error('Upload error:', error);
      }
    }
  }, [projectId, maxSize, allowedTypes, upload, onUploadComplete, reset]);

  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDrop,
    maxFiles,
    maxSize,
    accept: allowedTypes.reduce((acc, type) => {
      acc[type] = [];
      return acc;
    }, {} as Record<string, string[]>)
  });

  return (
    <div className={cn("space-y-4", className)}>
      {/* Drop Zone */}
      <div
        {...getRootProps()}
        className={cn(
          "border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer",
          isDragActive ? "border-primary bg-primary/5" : "border-muted-foreground/25 hover:border-primary/50",
          isUploading && "pointer-events-none opacity-50"
        )}
      >
        <input {...getInputProps()} />
        
        <div className="space-y-4">
          <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
            <Upload className="w-6 h-6 text-primary" />
          </div>
          
          <div className="space-y-2">
            <h3 className="font-semibold">
              {isDragActive ? "Drop files here" : "Upload project files"}
            </h3>
            <p className="text-sm text-muted-foreground">
              Drag and drop files here, or click to browse
            </p>
            <p className="text-xs text-muted-foreground">
              Max {maxFiles} files, {Math.round(maxSize / 1024 / 1024)}MB each
            </p>
          </div>
        </div>
      </div>

      {/* Upload Progress */}
      {isUploading && progress && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span>Uploading...</span>
            <span>{progress.percentage}%</span>
          </div>
          <Progress value={progress.percentage} className="h-2" />
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span className="text-sm">{error}</span>
          <Button variant="ghost" size="sm" onClick={reset} className="ml-auto">
            <X className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* File Rejections */}
      {fileRejections.length > 0 && (
        <div className="space-y-2">
          {fileRejections.map(({ file, errors }) => (
            <div key={file.name} className="flex items-center gap-2 p-2 rounded bg-destructive/10 text-destructive text-sm">
              <File className="w-4 h-4 flex-shrink-0" />
              <span className="flex-1">{file.name}</span>
              <span>{errors[0].message}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
```

## Database Schema Updates

### Add file storage tracking to entities
```sql
-- Add file-specific columns to entities metadata
ALTER TABLE projects.entities 
ADD COLUMN file_path TEXT NULL,
ADD COLUMN file_size BIGINT NULL,
ADD COLUMN mime_type VARCHAR(255) NULL,
ADD COLUMN file_hash VARCHAR(64) NULL; -- For deduplication

-- Index for file operations
CREATE INDEX idx_entities_file_path ON projects.entities(file_path) WHERE file_path IS NOT NULL;
CREATE INDEX idx_entities_file_hash ON projects.entities(file_hash) WHERE file_hash IS NOT NULL;
CREATE INDEX idx_entities_mime_type ON projects.entities(mime_type) WHERE mime_type IS NOT NULL;
```

### File processing status tracking
```sql
-- Table for tracking file processing jobs
CREATE TABLE projects.file_processing (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_id UUID NOT NULL REFERENCES projects.entities(id) ON DELETE CASCADE,
    processing_type VARCHAR(50) NOT NULL, -- thumbnail, text_extraction, indexing
    status VARCHAR(50) DEFAULT 'pending', -- pending, processing, completed, failed
    progress_percentage INT DEFAULT 0,
    error_message TEXT NULL,
    result_data JSONB DEFAULT '{}',
    started_at TIMESTAMP WITH TIME ZONE NULL,
    completed_at TIMESTAMP WITH TIME ZONE NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_file_processing_entity ON projects.file_processing(entity_id);
CREATE INDEX idx_file_processing_status ON projects.file_processing(status);
CREATE INDEX idx_file_processing_type ON projects.file_processing(processing_type);
```

---

**Status**: File storage system designed and documented  
**Next**: TypeScript types for the complete entity system