"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Trash2, X } from "lucide-react";
import type { ProofDocument } from "../types/document";

interface DeleteConfirmationProps {
  document: ProofDocument | null;
  onCancel: () => void;
  onConfirm: (doc: ProofDocument) => void;
}

export function DeleteConfirmation({
  document,
  onCancel,
  onConfirm,
}: DeleteConfirmationProps) {
  return (
    <AnimatePresence>
      {document && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            className="absolute inset-0 bg-[#171615]/35 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-sm rounded-[28px] bg-[#fcf9f7] p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#fae3e7] text-[#b4233c]">
                <Trash2 className="h-5 w-5" />
              </div>
              <button
                type="button"
                onClick={onCancel}
                aria-label="Close delete dialog"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f1ebe6] text-[#171615] hover:bg-[#e5dbd2]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h2 id="delete-dialog-title" className="mt-4 font-display text-lg font-semibold text-[#171615]">
              Delete this document?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5c5752]">
              <strong className="font-semibold text-[#171615]">{document.name}</strong> along with its chat history, summary, and extracted fields will be permanently removed from this workspace.
            </p>

            <div className="mt-6 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onCancel}
                className="rounded-full px-4 py-2 text-sm font-medium text-[#5c5752] hover:bg-[#f1ebe6] hover:text-[#171615]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => onConfirm(document)}
                className="rounded-full bg-[#b4233c] px-5 py-2 text-sm font-medium text-white hover:bg-[#951c31]"
              >
                Delete document
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
