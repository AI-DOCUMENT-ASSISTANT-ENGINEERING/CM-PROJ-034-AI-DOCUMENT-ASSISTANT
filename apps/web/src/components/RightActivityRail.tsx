"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  ChevronRight,
  Download,
  FileCheck2,
  UploadCloud,
} from "lucide-react";
import { CATEGORY_STYLES, MONTHLY_ACTIVITY_DATA } from "../data/sampleDocuments";
import type { ProofDocument } from "../types/document";
import { CategoryIcon } from "./DocumentCard";
import { ProfileAvatar } from "./ProfileAvatar";
import type { WorkspaceProfile } from "../types/profile";

interface RightActivityRailProps {
  profile: WorkspaceProfile;
  onOpenProfile: () => void;
  documents: ProofDocument[];
  onOpenDocument: (docId: string) => void;
  onTriggerUpload: () => void;
  onOpenExport: (doc: ProofDocument) => void;
}

export function RightActivityRail({
  profile,
  onOpenProfile,
  documents,
  onOpenDocument,
  onTriggerUpload,
  onOpenExport,
}: RightActivityRailProps) {
  const [selectedMonth, setSelectedMonth] = useState("Dec");

  const completedCount = documents.filter((d) => d.status === "Completed").length;
  const totalFields = documents.reduce((acc, d) => acc + d.extractedFields.length, 0);
  const reviewedFields = documents.reduce(
    (acc, d) => acc + d.extractedFields.filter((f) => f.reviewed).length,
    0
  );

  const activeBar =
    MONTHLY_ACTIVITY_DATA.find((item) => item.month === selectedMonth) ??
    MONTHLY_ACTIVITY_DATA[MONTHLY_ACTIVITY_DATA.length - 1];
  const activeTotal = activeBar.legal + activeBar.financial + activeBar.operations + activeBar.research;

  const recentDocs = documents.slice(0, 3);

  return (
    <aside className="flex h-full flex-col gap-5 rounded-[30px] bg-[#f1ebe6] p-5">
      {/* Top action bar matching template */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => documents[0] && onOpenExport(documents[0])}
          disabled={documents.length === 0}
          aria-label="Export latest document report"
          title="Export latest report"
          className="flex h-9 w-9 items-center justify-center rounded-full text-[#171615] transition-colors hover:bg-white disabled:opacity-40"
        >
          <Download className="h-[18px] w-[18px]" />
        </button>

        <button
          type="button"
          onClick={onTriggerUpload}
          aria-label="Upload new document"
          title="Upload document"
          className="flex h-9 w-9 items-center justify-center rounded-full text-[#171615] transition-colors hover:bg-white"
        >
          <UploadCloud className="h-[18px] w-[18px]" />
        </button>
      </div>

      {/* Reviewer Workspace profile header */}
      <motion.button
        type="button"
        onClick={onOpenProfile}
        aria-label={`Edit profile for ${profile.displayName}`}
        whileHover={{ scale: 1.015 }}
        whileTap={{ scale: 0.99 }}
        transition={{ duration: 0.16 }}
        className="flex w-full flex-col items-center rounded-2xl px-2 py-1 text-center transition-colors hover:bg-white/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171615]"
      >
        <ProfileAvatar profile={profile} size="large" className="ring-white/70" />
        <span className="mt-3 font-display text-lg font-semibold tracking-[-0.015em] text-[#171615]">
          {profile.displayName}
        </span>
        <span className="text-xs text-[#6d6761]">{profile.role}</span>
        <span className="mt-2 text-[10px] font-semibold uppercase tracking-wide text-[#857f79]">
          Edit profile
        </span>
      </motion.button>

      {/* Summary bar mirroring template's "274 Friends" row */}
      <button
        type="button"
        onClick={() => documents[0] && onOpenDocument(documents[0].id)}
        disabled={documents.length === 0}
        className="flex w-full items-center justify-between rounded-full bg-white px-4 py-2.5 text-left transition-transform hover:scale-[1.01] disabled:cursor-default disabled:hover:scale-100"
      >
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#f1ebe6] text-[#171615]">
            <FileCheck2 className="h-3.5 w-3.5" />
          </span>
          <span className="text-sm font-medium text-[#171615] tabular-nums">
            <strong className="font-semibold">{completedCount}</strong> verified docs
          </span>
        </div>
        <span className="flex items-center gap-1 text-xs text-[#6d6761] tabular-nums">
          {reviewedFields}/{totalFields} fields
          <ChevronRight className="h-3.5 w-3.5" />
        </span>
      </button>

      {/* Stacked pastel monthly activity chart mirroring the template */}
      <div className="rounded-[24px] bg-white p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-[#857f79]">Review Activity</p>
            <div className="mt-1 flex items-center gap-2">
              <span className="font-display text-2xl font-bold tracking-[-0.02em] text-[#171615] tabular-nums">
                {activeTotal}
              </span>
              <span className="rounded-full bg-[#f7f3ef] px-2.5 py-0.5 text-[11px] font-medium text-[#45403b]">
                {selectedMonth} docs
              </span>
            </div>
          </div>
          <span className="text-xs font-medium text-[#857f79]">2026</span>
        </div>

        <div className="mt-5 grid grid-cols-6 items-end gap-2 h-[116px]">
          {MONTHLY_ACTIVITY_DATA.map((item) => {
            const total = item.legal + item.financial + item.operations + item.research;
            const maxHeight = 12;
            const isSelected = item.month === selectedMonth;
            const heightPct = Math.round((total / maxHeight) * 100);

            return (
              <button
                key={item.month}
                type="button"
                onClick={() => setSelectedMonth(item.month)}
                aria-label={`${item.month}: ${total} documents`}
                className="group flex h-full flex-col items-center justify-end gap-1.5 focus-visible:outline-none"
              >
                <div
                  className={`flex w-full max-w-[30px] flex-col overflow-hidden rounded-[9px] transition-all duration-150 ${
                    isSelected
                      ? "ring-2 ring-[#171615] ring-offset-2 ring-offset-white"
                      : "opacity-85 group-hover:opacity-100"
                  }`}
                  style={{ height: `${Math.max(36, heightPct)}%` }}
                >
                  <span style={{ flex: item.research, backgroundColor: CATEGORY_STYLES.Research.barHex }} />
                  <span style={{ flex: item.operations, backgroundColor: CATEGORY_STYLES.Operations.barHex }} />
                  <span style={{ flex: item.financial, backgroundColor: CATEGORY_STYLES.Financial.barHex }} />
                  <span style={{ flex: item.legal, backgroundColor: CATEGORY_STYLES.Legal.barHex }} />
                </div>
                <span
                  className={`text-[11px] tabular-nums transition-colors ${
                    isSelected
                      ? "rounded-full bg-[#171615] px-1.5 py-0.5 font-semibold text-white"
                      : "text-[#857f79]"
                  }`}
                >
                  {item.month}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recent documents stacked cards mirroring "My courses" */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-display text-sm font-semibold text-[#171615]">Recent documents</h3>
          <span className="text-xs text-[#857f79] tabular-nums">{recentDocs.length} shown</span>
        </div>

        <div className="space-y-2.5">
          {recentDocs.map((doc) => {
            const style = CATEGORY_STYLES[doc.category];
            return (
              <button
                key={doc.id}
                type="button"
                onClick={() => onOpenDocument(doc.id)}
                className={`relative w-full overflow-hidden rounded-[22px] ${style.bg} p-4 text-left transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-[#171615]`}
              >
                {/* Decorative soft curve inspired by template's right-side cards */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-55 ${style.accentBar}`}
                />
                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/90 text-[#171615]">
                        <CategoryIcon category={doc.category} className="h-3.5 w-3.5" />
                      </span>
                      <span className="truncate text-[11px] font-medium text-[#3c3733]">{doc.category}</span>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-semibold text-[#171615] tabular-nums">
                      <CheckCircle2 className="h-3 w-3 text-[#1d6a4c]" />
                      {doc.pageCount}p
                    </span>
                  </div>
                  <p className="mt-2.5 font-display text-sm font-semibold leading-snug text-[#171615] line-clamp-2">
                    {doc.name}
                  </p>
                  <p className="mt-1 text-[11px] text-[#4c4641] tabular-nums">
                    {doc.fileType} · {doc.extractedFields.length} fields
                  </p>
                </div>
              </button>
            );
          })}
          {recentDocs.length === 0 && (
            <div className="rounded-[22px] bg-white/75 px-4 py-6 text-center text-xs text-[#6d6761]">
              Uploaded documents will appear here for quick access.
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
