"use client";

import React from "react";
import {
  AlertCircle,
  ArrowUpRight,
  FileText,
  RefreshCw,
} from "lucide-react";
import type { ProofDocument } from "../types/document";

interface SummaryPanelProps {
  document: ProofDocument;
  onJumpToPage: (pageNumber: number) => void;
  onGenerateSummary: () => void;
}

export function SummaryPanel({
  document,
  onJumpToPage,
  onGenerateSummary,
}: SummaryPanelProps) {
  if (document.summaryLoading) {
    return (
      <div className="space-y-4 py-2" aria-busy="true" aria-label="Generating summary">
        <div className="rounded-2xl bg-white p-4 space-y-2.5 animate-pulse">
          <div className="h-3.5 w-28 rounded bg-[#e8e0d8]" />
          <div className="h-3 w-full rounded bg-[#f1ebe6]" />
          <div className="h-3 w-11/12 rounded bg-[#f1ebe6]" />
          <div className="h-3 w-3/4 rounded bg-[#f1ebe6]" />
        </div>
        <div className="rounded-2xl bg-white p-4 space-y-2.5 animate-pulse">
          <div className="h-3.5 w-24 rounded bg-[#e8e0d8]" />
          <div className="h-3 w-full rounded bg-[#f1ebe6]" />
          <div className="h-3 w-10/12 rounded bg-[#f1ebe6]" />
          <div className="h-3 w-4/5 rounded bg-[#f1ebe6]" />
        </div>
      </div>
    );
  }

  if (document.summaryError) {
    return (
      <div className="rounded-[22px] border border-[#e7b5be] bg-[#fdf2f4] p-5 text-sm text-[#8a1c31]">
        <div className="flex items-start gap-2.5">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div className="space-y-3">
            <div>
              <p className="font-semibold">Summary could not be generated</p>
              <p className="mt-1 text-xs leading-relaxed">{document.summaryError}</p>
            </div>
            <button
              type="button"
              onClick={onGenerateSummary}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#171615] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#2c2a28]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!document.summary) {
    return (
      <div className="rounded-[22px] bg-white px-5 py-10 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f1ebe6] text-[#171615]">
          <FileText className="h-5 w-5" />
        </div>
        <h3 className="mt-3 font-display text-base font-semibold text-[#171615]">
          No summary yet
        </h3>
        <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-[#5c5752]">
          Run AI analysis to generate an executive overview, key points, obligations, and section summaries.
        </p>
        <button
          type="button"
          onClick={onGenerateSummary}
          disabled={document.status !== "Completed"}
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#171615] px-4 py-2 text-xs font-medium text-white hover:bg-[#2c2a28] disabled:opacity-40"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Generate summary
        </button>
      </div>
    );
  }

  const { summary } = document;

  return (
    <div className="space-y-4 overflow-y-auto pr-1 custom-scrollbar">
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#e4ddd7]">
        <div>
          <h3 className="font-display text-sm font-semibold text-[#171615]">
            Document summary
          </h3>
          {document.isSamplePreview && (
            <p className="text-[11px] text-[#857f79]">Sample preview summary</p>
          )}
        </div>
        <button
          type="button"
          onClick={onGenerateSummary}
          disabled={document.status !== "Completed"}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-[#171615] hover:bg-[#e7dfd7] disabled:opacity-40"
        >
          <RefreshCw className="h-3 w-3" />
          Refresh
        </button>
      </div>

      {/* Overall Summary */}
      <section className="rounded-[20px] bg-white p-4">
        <h4 className="font-display text-xs font-semibold text-[#857f79]">
          Overview
        </h4>
        <p className="mt-2 text-sm leading-relaxed text-[#242220]">
          {summary.overview}
        </p>
      </section>

      {/* Key Points */}
      <section className="rounded-[20px] bg-white p-4">
        <h4 className="font-display text-xs font-semibold text-[#857f79]">
          Key points
        </h4>
        <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-[#242220]">
          {summary.keyPoints.map((point, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#171615]" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Important Info */}
      {summary.importantInfo.length > 0 && (
        <section className="rounded-[20px] bg-[#fff5e2] p-4">
          <h4 className="font-display text-xs font-semibold text-[#7a5010]">
            Important information & obligations
          </h4>
          <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-[#4f340a]">
            {summary.importantInfo.map((info, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#9a6311]" />
                <span>{info}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Section-wise Summaries */}
      <section className="space-y-2">
        <h4 className="px-1 font-display text-xs font-semibold text-[#857f79]">
          Section-wise breakdown
        </h4>
        <div className="space-y-2">
          {summary.sections.map((section, idx) => (
            <button
              key={`${section.title}-${idx}`}
              type="button"
              onClick={() => onJumpToPage(section.pageNumber || 1)}
              className="group w-full rounded-[18px] bg-white p-3.5 text-left transition-colors hover:bg-[#fcf9f7] border border-transparent hover:border-[#d8cfc7]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-xs font-semibold text-[#171615]">
                  {section.title}
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] text-[#857f79] tabular-nums group-hover:text-[#171615]">
                  {section.pageRange}
                  <ArrowUpRight className="h-3 w-3" />
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5c5752]">
                {section.summary}
              </p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
