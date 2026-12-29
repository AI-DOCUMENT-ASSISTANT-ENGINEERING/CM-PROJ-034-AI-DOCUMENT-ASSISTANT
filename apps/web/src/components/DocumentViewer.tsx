"use client";

import React, { useEffect, useRef } from "react";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Download,
  Highlighter,
  Loader2,
  Trash2,
  X,
} from "lucide-react";
import { CATEGORY_STYLES } from "../data/sampleDocuments";
import { formatFileSize } from "../lib/fileParser";
import type { ActiveHighlight, ProofDocument } from "../types/document";
import { CategoryIcon, formatShortDate } from "./DocumentCard";
import { PageNavigation } from "./PageNavigation";
import { SectionNavigation } from "./SectionNavigation";

interface DocumentViewerProps {
  document: ProofDocument;
  currentPage: number;
  onPageChange: (page: number) => void;
  zoom: number;
  onZoomChange: (zoom: number) => void;
  activeHighlight: ActiveHighlight | null;
  onClearHighlight: () => void;
  onBackToLibrary: () => void;
  onOpenExport: () => void;
  onDelete: () => void;
}

function renderHighlightedParagraph(text: string, quote: string | null): React.ReactNode {
  if (!quote || quote.trim().length < 6) {
    return text;
  }

  const trimmedQuote = quote.trim().replace(/\s+/g, " ");
  const normalizedText = text;
  const directIdx = normalizedText.toLowerCase().indexOf(trimmedQuote.toLowerCase());

  if (directIdx !== -1) {
    const before = normalizedText.slice(0, directIdx);
    const match = normalizedText.slice(directIdx, directIdx + trimmedQuote.length);
    const after = normalizedText.slice(directIdx + trimmedQuote.length);
    return (
      <>
        {before}
        <mark className="evidence-highlight">{match}</mark>
        {after}
      </>
    );
  }

  // Fallback: match a distinctive shorter substring from the quote.
  const words = trimmedQuote.split(" ").filter((w) => w.length > 2);
  if (words.length >= 4) {
    const subPhrase = trimmedQuote.split(/\s+/).slice(0, 6).join(" ");
    const subIdx = normalizedText.toLowerCase().indexOf(subPhrase.toLowerCase());
    if (subIdx !== -1) {
      const before = normalizedText.slice(0, subIdx);
      const match = normalizedText.slice(subIdx, subIdx + subPhrase.length);
      const after = normalizedText.slice(subIdx + subPhrase.length);
      return (
        <>
          {before}
          <mark className="evidence-highlight">{match}</mark>
          {after}
        </>
      );
    }
  }

  return text;
}

export function DocumentViewer({
  document,
  currentPage,
  onPageChange,
  zoom,
  onZoomChange,
  activeHighlight,
  onClearHighlight,
  onBackToLibrary,
  onOpenExport,
  onDelete,
}: DocumentViewerProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const pageData =
    document.pages.find((p) => p.pageNumber === currentPage) ?? document.pages[0];

  const highlightOnThisPage =
    activeHighlight && activeHighlight.pageNumber === pageData?.pageNumber
      ? activeHighlight.quote
      : null;

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    if (highlightOnThisPage) {
      const mark = container.querySelector("mark.evidence-highlight");
      if (mark) {
        mark.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
    }
    container.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentPage, activeHighlight?.triggeredAt, highlightOnThisPage]);

  const catStyle = CATEGORY_STYLES[document.category];

  return (
    <div className="flex h-full min-h-[600px] flex-col gap-3">
      {/* Header strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] bg-[#f1ebe6] px-4 py-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackToLibrary}
            aria-label="Back to document library"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#171615] transition-colors hover:bg-[#e7dfd7]"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <span className={`hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${catStyle.bg} text-[#171615]`}>
            <CategoryIcon category={document.category} className="h-4 w-4" />
          </span>

          <div className="min-w-0">
            <h2 className="truncate font-display text-base font-semibold text-[#171615]">
              {document.name}
            </h2>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5c5752] tabular-nums">
              <span>{document.category}</span>
              <span aria-hidden="true">·</span>
              <span>{document.fileType}</span>
              <span aria-hidden="true">·</span>
              <span>{formatFileSize(document.sizeBytes)}</span>
              <span aria-hidden="true">·</span>
              <span>{formatShortDate(document.uploadedAt)}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-medium text-[#171615]">
                {document.status === "Completed" && <CheckCircle2 className="h-3.5 w-3.5 text-[#1d6a4c]" />}
                {(document.status === "Uploading" || document.status === "Processing") && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#925f1f]" />
                )}
                {document.status === "Failed" && <AlertCircle className="h-3.5 w-3.5 text-[#b4233c]" />}
                {document.status}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenExport}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-medium text-[#171615] transition-colors hover:bg-[#e7dfd7] whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            Export
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label="Delete document"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#5c5752] transition-colors hover:bg-[#fdf2f4] hover:text-[#b4233c]"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Controls bar */}
      <PageNavigation
        currentPage={currentPage}
        totalPages={document.pageCount}
        onPageChange={onPageChange}
        zoom={zoom}
        onZoomChange={onZoomChange}
      />

      {/* Active citation banner */}
      {activeHighlight && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#f2c069] bg-[#fff5e2] px-4 py-2.5 text-xs text-[#593a0b]">
          <div className="flex items-center gap-2 min-w-0">
            <Highlighter className="h-3.5 w-3.5 shrink-0 text-[#9a6311]" />
            <span className="truncate">
              Highlighting evidence on <strong>Page {activeHighlight.pageNumber}</strong>
              {activeHighlight.label ? ` · ${activeHighlight.label}` : ""}
            </span>
          </div>
          <button
            type="button"
            onClick={onClearHighlight}
            aria-label="Clear highlight"
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/80 px-2 py-0.5 font-medium text-[#593a0b] hover:bg-white"
          >
            <X className="h-3 w-3" />
            Clear
          </button>
        </div>
      )}

      {/* Main reader split: section nav + paper page */}
      <div className="grid flex-1 min-h-0 grid-cols-1 gap-3 lg:grid-cols-[200px_1fr]">
        <div className="lg:overflow-y-auto custom-scrollbar">
          <SectionNavigation
            sections={document.sections}
            currentPage={currentPage}
            onSelectSection={onPageChange}
          />
        </div>

        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto rounded-[26px] border border-[#e4ddd7] bg-[#faf6f3] p-4 sm:p-6 custom-scrollbar"
        >
          {pageData ? (
            <article
              className="mx-auto max-w-[72ch] rounded-[20px] border border-[#eae3dc] bg-white p-6 shadow-xs sm:p-10 transition-all duration-150"
              style={{ fontSize: `${zoom}%` }}
            >
              <div className="mb-6 flex items-center justify-between border-b border-[#f1ebe6] pb-3 text-[11px] font-medium text-[#857f79] tabular-nums">
                <span className="truncate pr-4">{pageData.title}</span>
                <span className="shrink-0 font-mono">
                  Page {pageData.pageNumber} / {document.pageCount}
                </span>
              </div>

              <div className="space-y-4 text-[0.95em] leading-[1.72] text-[#262422]">
                {pageData.content.split(/\n{2,}/).map((block, index) => {
                  const trimmed = block.trim();
                  if (!trimmed) return null;

                  if (/^#{1,3}\s+/.test(trimmed)) {
                    const headingText = trimmed.replace(/^#{1,3}\s+/, "");
                    return (
                      <h3
                        key={index}
                        className="pt-2 font-display text-[1.18em] font-semibold tracking-[-0.01em] text-[#171615]"
                      >
                        {renderHighlightedParagraph(headingText, highlightOnThisPage)}
                      </h3>
                    );
                  }

                  if (/^\d+(\.\d+)?\s+[A-Z]/.test(trimmed) && trimmed.length < 75 && !trimmed.includes("\n")) {
                    return (
                      <h4
                        key={index}
                        className="pt-2 font-display text-[1.05em] font-semibold text-[#171615]"
                      >
                        {renderHighlightedParagraph(trimmed, highlightOnThisPage)}
                      </h4>
                    );
                  }

                  if (trimmed.includes("\n- ")) {
                    const lines = trimmed.split("\n");
                    return (
                      <ul key={index} className="space-y-2 pl-5 list-disc">
                        {lines.map((line, li) => (
                          <li key={li}>
                            {renderHighlightedParagraph(
                              line.replace(/^[-*]\s+/, "").replace(/\*\*/g, ""),
                              highlightOnThisPage
                            )}
                          </li>
                        ))}
                      </ul>
                    );
                  }

                  return (
                    <p key={index} className="whitespace-pre-wrap">
                      {renderHighlightedParagraph(trimmed, highlightOnThisPage)}
                    </p>
                  );
                })}
              </div>
            </article>
          ) : (
            <div className="flex h-full items-center justify-center p-10 text-sm text-[#857f79]">
              No readable pages available for this document.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
