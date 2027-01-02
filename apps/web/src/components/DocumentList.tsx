"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  FileText,
  LayoutGrid,
  List,
  Loader2,
  Search,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { formatFileSize } from "../lib/fileParser";
import type {
  DocumentCategory,
  LibraryLayout,
  ProcessingStatus,
  ProofDocument,
  SupportedFileType,
} from "../types/document";
import { DocumentCard, formatShortDate } from "./DocumentCard";
import { AnimatedReveal } from "./reactbits/ReactBits";

interface DocumentListProps {
  documents: ProofDocument[];
  totalCount: number;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  categoryFilter?: "All" | DocumentCategory;
  onCategoryFilterChange?: (cat: "All" | DocumentCategory) => void;
  fileTypeFilter: "All" | SupportedFileType;
  onFileTypeFilterChange: (ft: "All" | SupportedFileType) => void;
  statusFilter: "All" | ProcessingStatus;
  onStatusFilterChange: (st: "All" | ProcessingStatus) => void;
  layout: LibraryLayout;
  onLayoutChange: (mode: LibraryLayout) => void;
  onOpenDocument: (docId: string) => void;
  onDeleteDocument: (doc: ProofDocument) => void;
  onResetFilters: () => void;
  onTriggerUpload: () => void;
}

const FILE_TYPES: Array<"All" | SupportedFileType> = ["All", "PDF", "TXT", "MD", "CSV", "JSON"];
const STATUSES: Array<"All" | ProcessingStatus> = ["All", "Completed", "Processing", "Uploading", "Failed"];

export function DocumentList({
  documents,
  totalCount,
  searchQuery,
  onSearchChange,
  fileTypeFilter,
  onFileTypeFilterChange,
  statusFilter,
  onStatusFilterChange,
  layout,
  onLayoutChange,
  onOpenDocument,
  onDeleteDocument,
  onResetFilters,
  onTriggerUpload,
}: DocumentListProps) {
  const [filterOpen, setFilterOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!filterOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setFilterOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFilterOpen(false);
    };
    window.document.addEventListener("mousedown", handleClickOutside);
    window.document.addEventListener("keydown", handleEscape);
    return () => {
      window.document.removeEventListener("mousedown", handleClickOutside);
      window.document.removeEventListener("keydown", handleEscape);
    };
  }, [filterOpen]);

  const activeDropdownFilterCount =
    (fileTypeFilter !== "All" ? 1 : 0) + (statusFilter !== "All" ? 1 : 0);

  const hasActiveFilters = searchQuery.trim().length > 0 || activeDropdownFilterCount > 0;

  return (
    <section aria-labelledby="all-documents-heading" className="space-y-5 pt-1">
      {/* Header row with clean All Documents heading + compact toolbar */}
      <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-baseline gap-2.5">
          <h2
            id="all-documents-heading"
            className="font-display text-xl font-semibold tracking-[-0.02em] text-[#171615]"
          >
            All Documents
          </h2>
          <span aria-live="polite" aria-atomic="true" className="text-xs font-medium text-[#857f79] tabular-nums">
            {documents.length === totalCount
              ? `${totalCount}`
              : `${documents.length} of ${totalCount}`}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Compact search bar */}
          <div className="relative flex-1 min-w-[180px] sm:w-[220px] sm:flex-none">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#857f79]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search documents..."
              aria-label="Search documents by name"
              className="w-full rounded-full border border-[#e4ddd7] bg-white py-2 pl-9 pr-3.5 text-xs text-[#171615] placeholder:text-[#857f79] transition-colors focus:border-[#171615] focus:outline-none"
            />
          </div>

          {/* Small filter dropdown for file type and processing status */}
          <div className="relative" ref={filterRef}>
            <button
              type="button"
              onClick={() => setFilterOpen((prev) => !prev)}
              aria-expanded={filterOpen}
              aria-haspopup="menu"
              aria-label="Filter documents by file type and status"
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171615] ${
                activeDropdownFilterCount > 0 || filterOpen
                  ? "border-[#171615] bg-[#171615] text-white"
                  : "border-[#e4ddd7] bg-white text-[#171615] hover:bg-[#f7f3ef]"
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filter</span>
              {activeDropdownFilterCount > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[10px] font-semibold text-[#171615] tabular-nums">
                  {activeDropdownFilterCount}
                </span>
              )}
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  filterOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {filterOpen && (
              <div
                role="menu"
                aria-label="Document filters"
                className="absolute right-0 z-30 mt-2 w-64 rounded-[22px] border border-[#e4ddd7] bg-white p-4 shadow-lg"
              >
                <div className="space-y-3.5">
                  <div>
                    <label
                      htmlFor="filter-file-type"
                      className="block text-[11px] font-semibold text-[#857f79] mb-1.5"
                    >
                      File type
                    </label>
                    <select
                      id="filter-file-type"
                      value={fileTypeFilter}
                      onChange={(e) =>
                        onFileTypeFilterChange(e.target.value as "All" | SupportedFileType)
                      }
                      className="w-full rounded-xl border border-[#e4ddd7] bg-[#fcf9f7] px-3 py-2 text-xs font-medium text-[#171615] focus:border-[#171615] focus:outline-none"
                    >
                      {FILE_TYPES.map((ft) => (
                        <option key={ft} value={ft}>
                          {ft === "All" ? "All file types" : ft}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="filter-status"
                      className="block text-[11px] font-semibold text-[#857f79] mb-1.5"
                    >
                      Processing status
                    </label>
                    <select
                      id="filter-status"
                      value={statusFilter}
                      onChange={(e) =>
                        onStatusFilterChange(e.target.value as "All" | ProcessingStatus)
                      }
                      className="w-full rounded-xl border border-[#e4ddd7] bg-[#fcf9f7] px-3 py-2 text-xs font-medium text-[#171615] focus:border-[#171615] focus:outline-none"
                    >
                      {STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st === "All" ? "All statuses" : st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#f1ebe6]">
                    <button
                      type="button"
                      onClick={() => {
                        onFileTypeFilterChange("All");
                        onStatusFilterChange("All");
                      }}
                      disabled={activeDropdownFilterCount === 0}
                      className="text-xs font-medium text-[#5c5752] hover:text-[#171615] disabled:opacity-40"
                    >
                      Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setFilterOpen(false)}
                      className="rounded-full bg-[#171615] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#2c2a28]"
                    >
                      Done
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Grid / List view switcher */}
          <div className="inline-flex items-center rounded-full bg-[#f1ebe6] p-1">
            <button
              type="button"
              onClick={() => onLayoutChange("grid")}
              aria-label="Grid view"
              aria-pressed={layout === "grid"}
              className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
                layout === "grid"
                  ? "bg-white text-[#171615] shadow-sm"
                  : "text-[#5c5752] hover:text-[#171615]"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onLayoutChange("list")}
              aria-label="List view"
              aria-pressed={layout === "list"}
              className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
                layout === "list"
                  ? "bg-white text-[#171615] shadow-sm"
                  : "text-[#5c5752] hover:text-[#171615]"
              }`}
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Active filter summary line */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5c5752]">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>Filtered by:</span>
            {searchQuery.trim().length > 0 && (
              <span className="font-medium text-[#171615]">“{searchQuery.trim()}”</span>
            )}
            {fileTypeFilter !== "All" && (
              <span className="font-medium text-[#171615]">Type: {fileTypeFilter}</span>
            )}
            {statusFilter !== "All" && (
              <span className="font-medium text-[#171615]">Status: {statusFilter}</span>
            )}
          </div>
          <button
            type="button"
            onClick={onResetFilters}
            className="font-medium text-[#171615] underline underline-offset-4 hover:text-[#5c5752]"
          >
            Clear filters
          </button>
        </div>
      )}

      {/* Empty state */}
      {documents.length === 0 ? (
        <div className="rounded-[26px] border border-dashed border-[#d8cfc7] bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f1ebe6] text-[#171615]">
            <FileText className="h-5 w-5" />
          </div>
          <h3 className="mt-4 font-display text-lg font-semibold text-[#171615]">
            {totalCount === 0 ? "Your document library is empty" : "No documents match your filters"}
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#5c5752]">
            {totalCount === 0
              ? "Upload a PDF, TXT, Markdown, CSV, or JSON file to parse and inspect it in this browser."
              : "Try widening your search query or resetting the file type and processing status filters."}
          </p>
          <div className="mt-5 flex items-center justify-center gap-3">
            {totalCount === 0 ? (
              <button
                type="button"
                onClick={onTriggerUpload}
                className="inline-flex items-center gap-2 rounded-full bg-[#171615] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#2c2a28]"
              >
                <UploadCloud className="h-4 w-4" />
                Upload first document
              </button>
            ) : (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-2 rounded-full bg-[#171615] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#2c2a28]"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>
      ) : layout === "grid" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {documents.map((doc, idx) => (
            <AnimatedReveal key={doc.id} delay={Math.min(idx * 0.04, 0.2)}>
              <DocumentCard
                document={doc}
                onOpen={onOpenDocument}
                onDelete={onDeleteDocument}
              />
            </AnimatedReveal>
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-[24px] border border-[#e4ddd7] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#ece5df] text-xs font-medium text-[#857f79]">
                  <th className="px-5 py-3.5">Document</th>
                  <th className="px-4 py-3.5">Type</th>
                  <th className="px-4 py-3.5">Size</th>
                  <th className="px-4 py-3.5">Uploaded</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1ebe6]">
                {documents.map((doc) => (
                  <tr
                    key={doc.id}
                    onClick={() => onOpenDocument(doc.id)}
                    className="cursor-pointer transition-colors hover:bg-[#faf6f3]"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#f1ebe6] text-[#171615]">
                          <FileText className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-[#171615] max-w-[260px]">
                            {doc.name}
                          </p>
                          <p className="text-xs text-[#857f79] tabular-nums">
                            {doc.pageCount} {doc.pageCount === 1 ? "page" : "pages"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-[#5c5752] whitespace-nowrap">
                      {doc.fileType}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#5c5752] tabular-nums whitespace-nowrap">
                      {formatFileSize(doc.sizeBytes)}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#5c5752] tabular-nums whitespace-nowrap">
                      {formatShortDate(doc.uploadedAt)}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#171615]">
                        {doc.status === "Completed" && (
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#1d6a4c]" />
                        )}
                        {(doc.status === "Uploading" || doc.status === "Processing") && (
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#925f1f]" />
                        )}
                        {doc.status === "Failed" && (
                          <AlertCircle className="h-3.5 w-3.5 text-[#b4233c]" />
                        )}
                        {doc.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenDocument(doc.id);
                          }}
                          className="rounded-full bg-[#f1ebe6] px-3 py-1 text-xs font-medium text-[#171615] hover:bg-[#e5dbd3]"
                        >
                          Open
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteDocument(doc);
                          }}
                          aria-label={`Delete ${doc.name}`}
                          className="rounded-full p-1.5 text-[#857f79] hover:bg-[#fdf2f4] hover:text-[#b4233c]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {documents.length > 0 && (
        <p role="note" className="flex items-start gap-2 rounded-2xl border border-[#e4ddd7] bg-white/70 px-3.5 py-3 text-xs leading-relaxed text-[#5c5752]">
          <Sparkles className="h-3.5 w-3.5 shrink-0" />
          <span>
            Demo workspace: uploaded files are parsed in this browser and saved in unencrypted browser storage. AI analysis and protected server storage require a connected backend. Avoid confidential files; preloaded records are sample previews.
          </span>
        </p>
      )}
    </section>
  );
}
