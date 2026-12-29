"use client";

import React, { useState } from "react";
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  LayoutGrid,
  Pencil,
  Table2,
  X,
} from "lucide-react";
import type { ExtractedField, ProofDocument } from "../types/document";

interface ExtractedFieldsProps {
  document: ProofDocument;
  onJumpToField: (field: ExtractedField) => void;
  onToggleReviewed: (fieldId: string) => void;
  onUpdateFieldValue: (fieldId: string, newValue: string) => void;
}

export function ExtractedFields({
  document,
  onJumpToField,
  onToggleReviewed,
  onUpdateFieldValue,
}: ExtractedFieldsProps) {
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftValue, setDraftValue] = useState("");

  const fields = document.extractedFields;
  const reviewedCount = fields.filter((f) => f.reviewed).length;
  const unknownCount = fields.filter((f) => f.value.trim().toLowerCase() === "unknown").length;

  const startEdit = (field: ExtractedField) => {
    setEditingId(field.id);
    setDraftValue(field.value);
  };

  const commitEdit = (fieldId: string) => {
    const cleaned = draftValue.trim();
    onUpdateFieldValue(fieldId, cleaned || "Unknown");
    setEditingId(null);
  };

  if (fields.length === 0) {
    return (
      <div className="rounded-[22px] bg-white px-5 py-10 text-center">
        <h3 className="font-display text-base font-semibold text-[#171615]">
          No extracted fields yet
        </h3>
        <p className="mx-auto mt-1 max-w-xs text-xs text-[#5c5752]">
          Run AI summary analysis to extract key entities, dates, figures, and terms automatically.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 overflow-y-auto pr-1 custom-scrollbar">
      {/* Header & view switch */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#e4ddd7]">
        <div>
          <h3 className="font-display text-sm font-semibold text-[#171615]">
            Extracted fields
          </h3>
          <p className="text-xs text-[#857f79] tabular-nums">
            {reviewedCount}/{fields.length} reviewed
            {unknownCount > 0 ? ` · ${unknownCount} unknown` : ""}
          </p>
        </div>

        <div className="inline-flex items-center rounded-full bg-white p-1">
          <button
            type="button"
            onClick={() => setViewMode("cards")}
            aria-label="Card layout"
            aria-pressed={viewMode === "cards"}
            className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
              viewMode === "cards" ? "bg-[#171615] text-white" : "text-[#5c5752] hover:text-[#171615]"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode("table")}
            aria-label="Table layout"
            aria-pressed={viewMode === "table"}
            className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
              viewMode === "table" ? "bg-[#171615] text-white" : "text-[#5c5752] hover:text-[#171615]"
            }`}
          >
            <Table2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {viewMode === "cards" ? (
        <div className="space-y-2.5">
          {fields.map((field) => {
            const isUnknown = field.value.trim().toLowerCase() === "unknown";
            const isEditing = editingId === field.id;

            return (
              <div
                key={field.id}
                className="rounded-[20px] border border-[#e4ddd7] bg-white p-3.5 transition-colors hover:border-[#cfc5bc]"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-medium text-[#857f79]">{field.fieldName}</span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {field.confidence !== undefined && !isUnknown && (
                      <span className="font-mono text-[11px] text-[#5c5752] tabular-nums">
                        {Math.round(field.confidence * 100)}%
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => onToggleReviewed(field.id)}
                      aria-label={field.reviewed ? `Unmark ${field.fieldName} reviewed` : `Mark ${field.fieldName} reviewed`}
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium transition-colors ${
                        field.reviewed
                          ? "bg-[#e3f4ec] text-[#1d6a4c]"
                          : "bg-[#f1ebe6] text-[#5c5752] hover:bg-[#e5dbd2]"
                      }`}
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      {field.reviewed ? "Reviewed" : "Review"}
                    </button>
                  </div>
                </div>

                {isEditing ? (
                  <div className="mt-2 flex items-center gap-1.5">
                    <input
                      type="text"
                      value={draftValue}
                      onChange={(e) => setDraftValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") commitEdit(field.id);
                        if (e.key === "Escape") setEditingId(null);
                      }}
                      autoFocus
                      className="flex-1 rounded-lg border border-[#171615] bg-[#fcf9f7] px-2.5 py-1 text-sm text-[#171615] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => commitEdit(field.id)}
                      aria-label="Save field value"
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-[#171615] text-white"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      aria-label="Cancel edit"
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-[#f1ebe6] text-[#171615]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <p
                      className={`text-sm font-semibold ${
                        isUnknown ? "italic text-[#857f79]" : "text-[#171615]"
                      }`}
                    >
                      {isUnknown ? "Unknown" : field.value}
                    </p>
                    <button
                      type="button"
                      onClick={() => startEdit(field)}
                      aria-label={`Edit ${field.fieldName}`}
                      title="Edit value"
                      className="rounded-full p-1 text-[#857f79] hover:bg-[#f1ebe6] hover:text-[#171615]"
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                  </div>
                )}

                {field.pageNumber > 0 && (
                  <button
                    type="button"
                    onClick={() => onJumpToField(field)}
                    className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-[#5c5752] underline underline-offset-2 hover:text-[#171615] tabular-nums"
                  >
                    Source: Page {field.pageNumber}
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-[20px] border border-[#e4ddd7] bg-white">
          <table className="w-full min-w-[360px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#f1ebe6] text-[#857f79]">
                <th className="px-3 py-2.5 font-medium">Field</th>
                <th className="px-3 py-2.5 font-medium">Value</th>
                <th className="px-3 py-2.5 font-medium">Page</th>
                <th className="px-3 py-2.5 font-medium text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1ebe6]">
              {fields.map((field) => {
                const isUnknown = field.value.trim().toLowerCase() === "unknown";
                return (
                  <tr key={field.id} className="hover:bg-[#fcf9f7]">
                    <td className="px-3 py-2.5 font-medium text-[#5c5752]">{field.fieldName}</td>
                    <td className={`px-3 py-2.5 font-semibold ${isUnknown ? "italic text-[#857f79]" : "text-[#171615]"}`}>
                      {isUnknown ? "Unknown" : field.value}
                    </td>
                    <td className="px-3 py-2.5 tabular-nums whitespace-nowrap">
                      {field.pageNumber > 0 ? (
                        <button
                          type="button"
                          onClick={() => onJumpToField(field)}
                          className="inline-flex items-center gap-0.5 text-[#171615] underline underline-offset-2"
                        >
                          p.{field.pageNumber}
                          <ArrowUpRight className="h-3 w-3" />
                        </button>
                      ) : (
                        <span className="text-[#857f79]">—</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => onToggleReviewed(field.id)}
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                          field.reviewed ? "bg-[#e3f4ec] text-[#1d6a4c]" : "bg-[#f1ebe6] text-[#5c5752]"
                        }`}
                      >
                        {field.reviewed ? "Reviewed" : "Mark"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
