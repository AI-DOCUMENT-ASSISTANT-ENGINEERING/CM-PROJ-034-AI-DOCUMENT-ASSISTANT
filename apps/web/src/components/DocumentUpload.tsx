"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  FileUp,
  Loader2,
  UploadCloud,
  X,
} from "lucide-react";
import { ACCEPT_ATTRIBUTE, formatFileSize } from "../lib/fileParser";
import type { ProcessingStatus } from "../types/document";

export interface UploadQueueItem {
  id: string;
  name: string;
  sizeBytes: number;
  status: ProcessingStatus;
  progress: number;
  error?: string;
}

interface DocumentUploadProps {
  onFilesSelected: (files: File[]) => void;
  queue: UploadQueueItem[];
  onDismissQueueItem: (id: string) => void;
  validationErrors: string[];
  onClearValidationErrors: () => void;
  compact?: boolean;
}

const STATUS_META: Record<
  ProcessingStatus,
  { label: string; colorClass: string; icon: React.ReactNode }
> = {
  Uploading: {
    label: "Uploading",
    colorClass: "text-[#5c5752]",
    icon: <Loader2 className="h-3.5 w-3.5 animate-spin" />,
  },
  Processing: {
    label: "Processing",
    colorClass: "text-[#925f1f]",
    icon: <Loader2 className="h-3.5 w-3.5 animate-spin" />,
  },
  Completed: {
    label: "Completed",
    colorClass: "text-[#1d6a4c]",
    icon: <CheckCircle2 className="h-3.5 w-3.5" />,
  },
  Failed: {
    label: "Failed",
    colorClass: "text-[#b4233c]",
    icon: <AlertCircle className="h-3.5 w-3.5" />,
  },
};

export function DocumentUpload({
  onFilesSelected,
  queue,
  onDismissQueueItem,
  validationErrors,
  onClearValidationErrors,
  compact = false,
}: DocumentUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      onFilesSelected(files);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length > 0) {
      onFilesSelected(files);
    }
    e.target.value = "";
  };

  return (
    <div className="space-y-3">
      <div
        role="region"
        aria-label="Document upload dropzone"
        onDragEnter={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          if (e.currentTarget.contains(e.relatedTarget as Node)) return;
          setIsDragging(false);
        }}
        onDrop={handleDrop}
        className={`relative rounded-[24px] border-2 border-dashed transition-all duration-200 ${
          isDragging
            ? "border-[#171615] bg-[#f4ece6] scale-[1.005]"
            : "border-[#d8cfc7] bg-white hover:border-[#b8aba0]"
        } ${compact ? "p-4" : "p-6"}`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPT_ATTRIBUTE}
          onChange={handleInputChange}
          className="hidden"
          aria-label="Choose documents to upload"
        />

        <div
          className={`flex flex-col gap-4 ${
            compact ? "sm:flex-row sm:items-center sm:justify-between" : "md:flex-row md:items-center md:justify-between"
          }`}
        >
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#f1ebe6] text-[#171615]">
              {isDragging ? <FileUp className="h-5 w-5" /> : <UploadCloud className="h-5 w-5" />}
            </div>
            <div>
              <h3 className="font-display text-base font-semibold text-[#171615]">
                {isDragging ? "Drop documents to upload" : "Upload documents to inspect"}
              </h3>
              <p className="mt-1 text-sm text-[#5c5752]">
                Add files to parse and inspect them in this browser.
              </p>
              <p className="mt-1.5 text-xs text-[#857f79] tabular-nums">
                PDF, TXT, MD, CSV, JSON · Max 15 MB per file
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#171615] px-5 py-2.5 text-sm font-medium text-white transition-transform hover:bg-[#2c2a28] active:scale-[0.98] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171615]"
          >
            <FileUp className="h-4 w-4" />
            Browse files
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {validationErrors.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            role="alert"
            className="rounded-2xl border border-[#e7b5be] bg-[#fdf2f4] px-4 py-3 text-sm text-[#8a1c31]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                {validationErrors.map((err, idx) => (
                  <p key={`${err}-${idx}`} className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{err}</span>
                  </p>
                ))}
              </div>
              <button
                type="button"
                onClick={onClearValidationErrors}
                aria-label="Dismiss validation errors"
                className="rounded-full p-1 hover:bg-[#f6dbe0]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        {queue.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            role="region"
            aria-label="Upload progress"
            aria-live="polite"
            className="space-y-2"
          >
            {queue.map((item) => {
              const meta = STATUS_META[item.status];
              return (
                <div
                  key={item.id}
                  aria-busy={item.status === "Uploading" || item.status === "Processing"}
                  className="rounded-2xl border border-[#e4ddd7] bg-white px-4 py-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#171615]">{item.name}</p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#857f79] tabular-nums">
                        <span>{formatFileSize(item.sizeBytes)}</span>
                        <span aria-hidden="true">·</span>
                        <span className={`inline-flex items-center gap-1 font-medium ${meta.colorClass}`}>
                          {meta.icon}
                          {meta.label}
                        </span>
                        {item.status !== "Failed" && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{Math.round(item.progress)}%</span>
                          </>
                        )}
                      </div>
                    </div>
                    {(item.status === "Completed" || item.status === "Failed") && (
                      <button
                        type="button"
                        onClick={() => onDismissQueueItem(item.id)}
                        aria-label={`Dismiss ${item.name}`}
                        className="rounded-full p-1.5 text-[#5c5752] hover:bg-[#f1ebe6] hover:text-[#171615]"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <div
                    className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#f1ebe6]"
                    role="progressbar"
                    aria-label={`${item.name} upload progress`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={item.status === "Failed" ? 100 : Math.round(item.progress)}
                    aria-valuetext={`${meta.label}${item.status === "Failed" ? "" : `, ${Math.round(item.progress)} percent`}`}
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${
                        item.status === "Failed"
                          ? "bg-[#c8334e]"
                          : item.status === "Completed"
                          ? "bg-[#2c8a65]"
                          : "bg-[#171615]"
                      }`}
                      style={{ width: `${item.status === "Failed" ? 100 : item.progress}%` }}
                    />
                  </div>
                  {item.error && (
                    <p role="alert" className="mt-2 text-xs text-[#8a1c31]">{item.error}</p>
                  )}
                </div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
