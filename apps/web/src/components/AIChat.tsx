"use client";

import React, { useEffect, useRef, useState } from "react";
import { Loader2, MessageSquareText, RotateCcw, Send } from "lucide-react";
import type { Citation, ProofDocument } from "../types/document";
import { ChatMessage } from "./ChatMessage";

interface AIChatProps {
  document: ProofDocument;
  isLoading: boolean;
  onSendMessage: (question: string) => void;
  onClearChat: () => void;
  onJumpToCitation: (citation: Citation) => void;
}

export function AIChat({
  document,
  isLoading,
  onSendMessage,
  onClearChat,
  onJumpToCitation,
}: AIChatProps) {
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [document.chatMessages.length, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    setInput("");
    onSendMessage(trimmed);
  };

  const canAsk = document.status === "Completed" && document.pages.length > 0;

  return (
    <div className="flex h-full min-h-[480px] flex-col">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#e4ddd7]">
        <div>
          <h3 className="font-display text-sm font-semibold text-[#171615]">
            Ask this document
          </h3>
          <p className="text-xs text-[#857f79]">
            Connected AI responses include page citations you can verify.
          </p>
        </div>
        {document.chatMessages.length > 0 && (
          <button
            type="button"
            onClick={onClearChat}
            aria-label="Clear chat history"
            title="Reset conversation"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#5c5752] hover:bg-[#e7dfd7] hover:text-[#171615]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-3 overflow-y-auto py-4 pr-1 custom-scrollbar">
        {document.chatMessages.length === 0 ? (
          <div className="space-y-4 py-4">
            <div className="rounded-[22px] bg-white p-4 text-center">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-2xl bg-[#f1ebe6] text-[#171615]">
                <MessageSquareText className="h-4 w-4" />
              </div>
              <p className="mt-2.5 text-sm font-medium text-[#171615]">
                Verify any clause, figure, or policy
              </p>
              <p className="mt-1 text-xs text-[#857f79]">
                Questions are answered strictly from this document’s parsed pages.
              </p>
            </div>

            {document.suggestedQuestions.length > 0 && canAsk && (
              <div className="space-y-2">
                <p className="px-1 text-[11px] font-semibold text-[#857f79]">
                  Suggested questions
                </p>
                <div className="flex flex-col gap-2">
                  {document.suggestedQuestions.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => onSendMessage(q)}
                      disabled={isLoading}
                      className="rounded-2xl border border-[#e4ddd7] bg-white px-3.5 py-2.5 text-left text-xs font-medium text-[#2c2a28] transition-colors hover:border-[#171615] hover:bg-[#fcf9f7] disabled:opacity-50"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          document.chatMessages.map((msg) => (
            <ChatMessage
              key={msg.id}
              message={msg}
              onJumpToCitation={onJumpToCitation}
              onSelectFollowUp={(q) => {
                if (!isLoading) onSendMessage(q);
              }}
            />
          ))
        )}

        {isLoading && (
          <div className="flex items-center gap-2.5 rounded-[20px] border border-[#e4ddd7] bg-white px-4 py-3 text-xs font-medium text-[#5c5752]">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-[#171615]" />
            <span>Reading pages and verifying citations...</span>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Input form */}
      <form onSubmit={handleSubmit} className="pt-2 border-t border-[#e4ddd7]">
        <div className="flex items-end gap-2 rounded-[22px] border border-[#d8cfc7] bg-white p-2 focus-within:border-[#171615]">
          <textarea
            rows={1}
            value={input}
            disabled={!canAsk || isLoading}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            placeholder={
              canAsk
                ? "Ask a question about this document..."
                : "Finish parsing to ask questions..."
            }
            aria-label="Ask a question about the selected document"
            className="max-h-24 min-h-[36px] flex-1 resize-none bg-transparent px-2 py-1.5 text-sm text-[#171615] placeholder:text-[#857f79] focus:outline-none disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!canAsk || isLoading || input.trim().length === 0}
            aria-label="Send question"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#171615] text-white transition-transform hover:bg-[#2c2a28] active:scale-95 disabled:cursor-not-allowed disabled:opacity-35"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
