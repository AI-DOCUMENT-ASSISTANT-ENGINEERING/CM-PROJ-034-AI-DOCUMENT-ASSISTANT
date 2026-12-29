"use client";

import React from "react";
import { ListTree } from "lucide-react";
import type { DocumentSection } from "../types/document";

interface SectionNavigationProps {
  sections: DocumentSection[];
  currentPage: number;
  onSelectSection: (pageNumber: number) => void;
}

export function SectionNavigation({
  sections,
  currentPage,
  onSelectSection,
}: SectionNavigationProps) {
  if (sections.length === 0) return null;

  return (
    <nav aria-label="Document sections" className="rounded-2xl bg-[#f1ebe6] p-3">
      <div className="mb-2 flex items-center gap-2 px-1.5 text-xs font-semibold text-[#45403b]">
        <ListTree className="h-3.5 w-3.5" />
        <span>Sections</span>
      </div>
      <div className="flex gap-1.5 overflow-x-auto pb-1 custom-scrollbar lg:flex-col lg:overflow-x-visible lg:pb-0">
        {sections.map((sec) => {
          const active = sec.pageNumber === currentPage;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => onSelectSection(sec.pageNumber)}
              className={`flex shrink-0 items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors whitespace-nowrap lg:w-full lg:whitespace-normal ${
                active
                  ? "bg-[#171615] text-white"
                  : "bg-white/70 text-[#2c2a28] hover:bg-white"
              }`}
            >
              <span className="truncate lg:line-clamp-2 lg:whitespace-normal">{sec.title}</span>
              <span
                className={`shrink-0 font-mono text-[11px] tabular-nums ${
                  active ? "text-white/75" : "text-[#857f79]"
                }`}
              >
                p.{sec.pageNumber}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
