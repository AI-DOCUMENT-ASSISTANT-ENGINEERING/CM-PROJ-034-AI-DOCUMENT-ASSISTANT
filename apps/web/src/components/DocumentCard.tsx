"use client";

import React from "react";
import {
  AlertCircle,
  BookOpen,
  Briefcase,
  CheckCircle2,
  FlaskConical,
  Loader2,
  Scale,
  Trash2,
} from "lucide-react";
import { CATEGORY_STYLES } from "../data/sampleDocuments";
import { formatFileSize } from "../lib/fileParser";
import type { DocumentCategory, ProofDocument } from "../types/document";
import { SpotlightSurface } from "./reactbits/ReactBits";

export function CategoryIcon({
  category,
  className = "h-4 w-4",
}: {
  category: DocumentCategory;
  className?: string;
}) {
  switch (category) {
    case "Legal":
      return <Scale className={className} />;
    case "Financial":
      return <Briefcase className={className} />;
    case "Operations":
      return <BookOpen className={className} />;
    case "Research":
      return <FlaskConical className={className} />;
  }
}

interface DocumentCardProps {
  document: ProofDocument;
  onOpen: (docId: string) => void;
  onDelete: (doc: ProofDocument) => void;
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Recent";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function DocumentCard({ document, onOpen, onDelete }: DocumentCardProps) {
  const style = CATEGORY_STYLES[document.category];
  const reviewedCount = document.extractedFields.filter((f) => f.reviewed).length;

  const statusContent = (() => {
    switch (document.status) {
      case "Uploading":
        return {
          icon: <Loader2 className="h-3.5 w-3.5 animate-spin text-[#5c5752]" />,
          text: `${Math.round(document.uploadProgress)}%`,
        };
      case "Processing":
        return {
          icon: <Loader2 className="h-3.5 w-3.5 animate-spin text-[#925f1f]" />,
          text: "Parsing",
        };
      case "Failed":
        return {
          icon: <AlertCircle className="h-3.5 w-3.5 text-[#b4233c]" />,
          text: "Failed",
        };
      default:
        return {
          icon: <CheckCircle2 className="h-3.5 w-3.5 text-[#1d6a4c]" />,
          text: `${document.pageCount}p`,
        };
    }
  })();

  return (
    <SpotlightSurface
      className={`group rounded-[26px] ${style.bg} ${style.hoverBg} transition-transform duration-200 hover:-translate-y-0.5`}
    >
      <article
        onClick={() => onOpen(document.id)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpen(document.id);
          }
        }}
        className="flex h-full min-h-[206px] cursor-pointer flex-col justify-between p-5 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#171615]"
      >
        {/* Top row matching attached template */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${style.iconBg} text-[#171615]`}>
              <CategoryIcon category={document.category} className="h-4 w-4" />
            </span>
            <span className="truncate text-xs font-medium text-[#2c2a28]">
              {document.category}
            </span>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-[#171615] tabular-nums whitespace-nowrap">
            {statusContent.icon}
            {statusContent.text}
          </span>
        </div>

        {/* Title area */}
        <div className="my-5">
          <h3 className="font-display text-[1.16rem] font-semibold leading-[1.3] tracking-[-0.015em] text-[#171615] line-clamp-2">
            {document.name}
          </h3>
          {document.isSamplePreview && (
            <p className="mt-1.5 text-[11px] font-medium text-[#4a4540]">
              Sample preview · Ready to inspect
            </p>
          )}
          {document.errorMessage && document.status === "Failed" && (
            <p className="mt-1.5 text-xs text-[#8a1c31] line-clamp-1">
              {document.errorMessage}
            </p>
          )}
        </div>

        {/* Bottom metadata & actions */}
        <div className="flex items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs font-medium text-[#45403b] tabular-nums">
            <span>{document.fileType}</span>
            <span aria-hidden="true">·</span>
            <span>{formatFileSize(document.sizeBytes)}</span>
            <span aria-hidden="true">·</span>
            <span>{formatShortDate(document.uploadedAt)}</span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {document.extractedFields.length > 0 && (
              <span
                title="Fields reviewed"
                className="hidden sm:inline text-[11px] font-medium text-[#45403b] tabular-nums mr-1"
              >
                {reviewedCount}/{document.extractedFields.length}
              </span>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(document);
              }}
              aria-label={`Delete ${document.name}`}
              title="Delete document"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/75 text-[#45403b] transition-colors hover:bg-white hover:text-[#b4233c] focus-visible:outline-2 focus-visible:outline-[#171615]"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </article>
    </SpotlightSurface>
  );
}
