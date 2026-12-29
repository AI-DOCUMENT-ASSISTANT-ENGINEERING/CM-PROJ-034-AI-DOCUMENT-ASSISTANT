"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Download, Eye, EyeOff, FileCode2, FileSpreadsheet, FileText, X } from "lucide-react";
import type { ProofDocument } from "../types/document";
import { buildDocumentExport, exportDocumentReport, type ExportFormat } from "../lib/api";

interface ExportDialogProps {
  document: ProofDocument | null;
  onClose: () => void;
  onExportSuccess: (message: string) => void;
  onExportError: (message: string) => void;
}

const FORMAT_OPTIONS: Array<{
  id: ExportFormat;
  label: string;
  description: string;
  icon: React.ReactNode;
}> = [
  {
    id: "markdown",
    label: "Markdown (.md)",
    description: "Formatted executive report with sections and citations",
    icon: <FileText className="h-4 w-4" />,
  },
  {
    id: "json",
    label: "JSON (.json)",
    description: "Structured payload for downstream integrations",
    icon: <FileCode2 className="h-4 w-4" />,
  },
  {
    id: "csv",
    label: "CSV (.csv)",
    description: "Spreadsheet table of extracted fields and page refs",
    icon: <FileSpreadsheet className="h-4 w-4" />,
  },
];

async function copyTextWithFallback(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback for sandboxed iframes.
  }

  try {
    const textarea = window.document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    textarea.style.left = "-9999px";
    window.document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = window.document.execCommand("copy");
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}

export function ExportDialog({
  document,
  onClose,
  onExportSuccess,
  onExportError,
}: ExportDialogProps) {
  const [format, setFormat] = useState<ExportFormat>("markdown");
  const [includeSummary, setIncludeSummary] = useState(true);
  const [includeFields, setIncludeFields] = useState(true);
  const [includeCitations, setIncludeCitations] = useState(true);
  const [showPreview, setShowPreview] = useState(false);
  const [copied, setCopied] = useState(false);

  const exportDisabled =
    format !== "csv" && !includeSummary && !includeFields && !includeCitations;

  const previewExport = useMemo(() => {
    if (!document || exportDisabled) return null;
    return buildDocumentExport(document, format, {
      includeSummary,
      includeFields,
      includeCitations,
    });
  }, [document, format, includeSummary, includeFields, includeCitations, exportDisabled]);

  const handleExport = () => {
    if (!document || exportDisabled) return;
    try {
      const result = exportDocumentReport(document, format, {
        includeSummary,
        includeFields,
        includeCitations,
      });
      onExportSuccess(`Exported "${result.filename}".`);
      onClose();
    } catch (err) {
      onExportError(err instanceof Error ? err.message : "Failed to export document report.");
    }
  };

  const handleCopy = async () => {
    if (!previewExport) return;
    const ok = await copyTextWithFallback(previewExport.content);
    if (ok) {
      setCopied(true);
      onExportSuccess(`Copied ${format.toUpperCase()} export to clipboard.`);
      window.setTimeout(() => setCopied(false), 1800);
    } else {
      setShowPreview(true);
      onExportError("Could not copy automatically. Select the text from the preview below.");
    }
  };

  return (
    <AnimatePresence>
      {document && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="export-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#171615]/35 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className={`relative z-10 w-full ${
              showPreview ? "max-w-xl" : "max-w-md"
            } max-h-[90vh] overflow-y-auto rounded-[28px] bg-[#fcf9f7] p-6 shadow-xl transition-[max-width] duration-150 custom-scrollbar`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="export-dialog-title" className="font-display text-lg font-semibold text-[#171615]">
                  Export document insights
                </h2>
                <p className="mt-1 text-xs text-[#5c5752] truncate max-w-[300px]">
                  {document.name}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close export dialog"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f1ebe6] text-[#171615] hover:bg-[#e5dbd2]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-2">
              <p className="text-xs font-semibold text-[#857f79]">Export format</p>
              {FORMAT_OPTIONS.map((opt) => {
                const active = format === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFormat(opt.id)}
                    className={`flex w-full items-center gap-3 rounded-2xl border px-3.5 py-3 text-left transition-colors ${
                      active
                        ? "border-[#171615] bg-white"
                        : "border-[#e4ddd7] bg-white/60 hover:bg-white"
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        active ? "bg-[#171615] text-white" : "bg-[#f1ebe6] text-[#171615]"
                      }`}
                    >
                      {opt.icon}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#171615]">{opt.label}</p>
                      <p className="text-xs text-[#5c5752]">{opt.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {format !== "csv" && (
              <div className="mt-4 space-y-2 rounded-2xl bg-[#f1ebe6] p-3.5 text-xs text-[#2c2a28]">
                <p className="font-semibold text-[#5c5752]">Include sections</p>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeSummary}
                    onChange={(e) => setIncludeSummary(e.target.checked)}
                    className="accent-[#171615]"
                  />
                  <span>Executive & section summaries</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeFields}
                    onChange={(e) => setIncludeFields(e.target.checked)}
                    className="accent-[#171615]"
                  />
                  <span>Extracted fields ({document.extractedFields.length})</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeCitations}
                    onChange={(e) => setIncludeCitations(e.target.checked)}
                    className="accent-[#171615]"
                  />
                  <span>Q&A transcript & citations</span>
                </label>
              </div>
            )}

            {showPreview && previewExport && (
              <div className="mt-4 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-[#5c5752]">
                  <span className="font-medium truncate pr-2">{previewExport.filename}</span>
                  <span className="font-mono text-[11px] shrink-0">
                    {previewExport.content.length} chars
                  </span>
                </div>
                <textarea
                  readOnly
                  value={previewExport.content}
                  aria-label="Export preview"
                  onFocus={(e) => e.currentTarget.select()}
                  className="h-44 w-full rounded-2xl border border-[#e4ddd7] bg-white p-3 font-mono text-[11px] leading-relaxed text-[#2c2a28] focus:border-[#171615] focus:outline-none custom-scrollbar"
                />
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowPreview((prev) => !prev)}
                  disabled={exportDisabled}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#f1ebe6] px-3 py-2 text-xs font-medium text-[#171615] hover:bg-[#e5dbd2] disabled:opacity-40"
                >
                  {showPreview ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {showPreview ? "Hide" : "Preview"}
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  disabled={exportDisabled}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#f1ebe6] px-3 py-2 text-xs font-medium text-[#171615] hover:bg-[#e5dbd2] disabled:opacity-40"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-[#1d6a4c]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full px-3.5 py-2 text-sm font-medium text-[#5c5752] hover:bg-[#f1ebe6] hover:text-[#171615]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleExport}
                  disabled={exportDisabled}
                  className="inline-flex items-center gap-2 rounded-full bg-[#171615] px-5 py-2 text-sm font-medium text-white hover:bg-[#2c2a28] disabled:opacity-40"
                >
                  <Download className="h-4 w-4" />
                  Download
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
