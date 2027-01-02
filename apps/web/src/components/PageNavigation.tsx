"use client";

import React from "react";
import { ChevronLeft, ChevronRight, Minus, Plus, RotateCcw } from "lucide-react";

interface PageNavigationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  zoom: number;
  onZoomChange: (zoom: number) => void;
}

export function PageNavigation({
  currentPage,
  totalPages,
  onPageChange,
  zoom,
  onZoomChange,
}: PageNavigationProps) {
  const safeTotal = Math.max(1, totalPages);

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#e4ddd7] bg-white px-3 py-2">
      {/* Page controls */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage <= 1}
          aria-label="Previous page"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f7f3ef] text-[#171615] transition-colors hover:bg-[#e8dfd7] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-1.5 px-1.5 text-xs font-medium text-[#5c5752] tabular-nums">
          <span>Page</span>
          <input
            type="number"
            min={1}
            max={safeTotal}
            value={currentPage}
            onChange={(e) => {
              const parsed = Number.parseInt(e.target.value, 10);
              if (!Number.isNaN(parsed)) {
                onPageChange(Math.max(1, Math.min(safeTotal, parsed)));
              }
            }}
            aria-label="Current page number"
            className="w-11 rounded-lg border border-[#e4ddd7] bg-[#fcf9f7] py-1 text-center font-mono text-xs font-semibold text-[#171615] focus:border-[#171615] focus:outline-none"
          />
          <span>of {safeTotal}</span>
        </div>

        <button
          type="button"
          onClick={() => onPageChange(Math.min(safeTotal, currentPage + 1))}
          disabled={currentPage >= safeTotal}
          aria-label="Next page"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f7f3ef] text-[#171615] transition-colors hover:bg-[#e8dfd7] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Zoom controls */}
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onZoomChange(Math.max(80, zoom - 10))}
          disabled={zoom <= 80}
          aria-label="Zoom out"
          className="flex h-8 w-8 items-center justify-center rounded-full text-[#171615] transition-colors hover:bg-[#f1ebe6] disabled:opacity-40"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="min-w-[44px] text-center font-mono text-xs font-medium text-[#171615] tabular-nums">
          {zoom}%
        </span>
        <button
          type="button"
          onClick={() => onZoomChange(Math.min(140, zoom + 10))}
          disabled={zoom >= 140}
          aria-label="Zoom in"
          className="flex h-8 w-8 items-center justify-center rounded-full text-[#171615] transition-colors hover:bg-[#f1ebe6] disabled:opacity-40"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
        {zoom !== 100 && (
          <button
            type="button"
            onClick={() => onZoomChange(100)}
            aria-label="Reset zoom to 100%"
            title="Reset zoom"
            className="ml-0.5 flex h-8 w-8 items-center justify-center rounded-full text-[#5c5752] hover:bg-[#f1ebe6] hover:text-[#171615]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
