"use client";

import React from "react";
import { AlertTriangle, HelpCircle } from "lucide-react";
import type { ChatMessageItem, Citation } from "../types/document";
import { CitationReference } from "./CitationReference";

interface ChatMessageProps {
  message: ChatMessageItem;
  onJumpToCitation: (citation: Citation) => void;
  onSelectFollowUp: (question: string) => void;
}

export function ChatMessage({
  message,
  onJumpToCitation,
  onSelectFollowUp,
}: ChatMessageProps) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[88%] rounded-[20px] rounded-br-md bg-[#171615] px-4 py-2.5 text-sm leading-relaxed text-white">
          <p>{message.content}</p>
          <p className="mt-1 text-right text-[10px] text-white/60 tabular-nums">
            {message.timestamp}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start">
      <div
        className={`w-full max-w-[96%] space-y-3 rounded-[20px] rounded-bl-md border px-4 py-3 text-sm leading-relaxed ${
          message.error
            ? "border-[#e7b5be] bg-[#fdf2f4] text-[#8a1c31]"
            : message.answerAvailable === false
            ? "border-[#ecd2a4] bg-[#fff8ea] text-[#5c3d0e]"
            : "border-[#e4ddd7] bg-white text-[#242220]"
        }`}
      >
        {message.answerAvailable === false && !message.error && (
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#8a5811]">
            <HelpCircle className="h-3.5 w-3.5" />
            <span>Answer not found in document</span>
          </div>
        )}

        {message.error && (
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#8a1c31]">
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>Unable to answer</span>
          </div>
        )}

        <p className="whitespace-pre-wrap">{message.content}</p>

        {message.citations && message.citations.length > 0 && (
          <div className="space-y-1.5 pt-1">
            <p className="text-[11px] font-semibold text-[#857f79]">
              Source references ({message.citations.length})
            </p>
            <div className="space-y-1.5">
              {message.citations.map((citation, idx) => (
                <CitationReference
                  key={`${citation.pageNumber}-${idx}`}
                  citation={citation}
                  onJump={onJumpToCitation}
                />
              ))}
            </div>
          </div>
        )}

        {message.suggestedFollowUps && message.suggestedFollowUps.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {message.suggestedFollowUps.slice(0, 2).map((followUp) => (
              <button
                key={followUp}
                type="button"
                onClick={() => onSelectFollowUp(followUp)}
                className="rounded-full bg-[#f1ebe6] px-3 py-1 text-[11px] font-medium text-[#2c2a28] transition-colors hover:bg-[#e5dbd2]"
              >
                {followUp}
              </button>
            ))}
          </div>
        )}

        <p className="text-[10px] text-[#857f79] tabular-nums">{message.timestamp}</p>
      </div>
    </div>
  );
}
