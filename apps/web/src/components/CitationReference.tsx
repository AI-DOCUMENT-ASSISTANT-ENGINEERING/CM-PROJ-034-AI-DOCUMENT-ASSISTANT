"use client";

import React from "react";
import { ArrowUpRight, Bookmark } from "lucide-react";
import type { Citation } from "../types/document";

interface CitationReferenceProps {
  citation: Citation;
  onJump: (citation: Citation) => void;
}

export function CitationReference({ citation, onJump }: CitationReferenceProps) {
  return (
    <button
      type="button"
      onClick={() => onJump(citation)}
      className="group w-full rounded-xl border border-[#e4ddd7] bg-[#fcf9f7] px-3 py-2 text-left transition-all hover:border-[#171615] hover:bg-[#fff7e7] focus-visible:outline-2 focus-visible:outline-[#171615]"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#171615] tabular-nums">
          <Bookmark className="h-3 w-3 text-[#857f79] group-hover:text-[#171615]" />
          Page {citation.pageNumber}
          <span aria-hidden="true" className="text-[#bdb3aa]">·</span>
          <span className="truncate font-medium text-[#5c5752] max-w-[170px]">
            {citation.sectionTitle}
          </span>
        </span>
        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#857f79] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#171615]" />
      </div>
      {citation.quote && (
        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#5c5752] italic">
          “{citation.quote}”
        </p>
      )}
    </button>
  );
}
