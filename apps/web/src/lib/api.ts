import type {
  Citation,
  DocumentCategory,
  DocumentSummary,
  ExtractedField,
  ProofDocument,
} from "../types/document";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(/\/$/, "");

function apiUrl(path: string): string {
  return `${API_BASE_URL}${path}`;
}

interface AnalyzeResponse {
  category: DocumentCategory;
  summary: DocumentSummary;
  extractedFields: Array<{
    fieldName: string;
    value: string;
    pageNumber: number;
    confidence?: number;
    evidenceQuote?: string;
  }>;
  suggestedQuestions: string[];
}

interface ChatResponse {
  answerAvailable: boolean;
  answer: string;
  citations: Citation[];
  suggestedFollowUps: string[];
}

export async function analyzeDocumentWithAI(doc: Pick<ProofDocument, "name" | "fileType" | "pages">): Promise<{
  category: DocumentCategory;
  summary: DocumentSummary;
  extractedFields: ExtractedField[];
  suggestedQuestions: string[];
}> {
  const response = await fetch(apiUrl("/api/documents/analyze"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fileName: doc.name,
      fileType: doc.fileType,
      pages: doc.pages,
    }),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload?.error || "Failed to analyze document with AI.");
  }

  const data = payload as AnalyzeResponse;
  return {
    category: data.category || "Research",
    summary: data.summary,
    extractedFields: (data.extractedFields || []).map((field, index) => ({
      id: `field-${Date.now()}-${index}`,
      fieldName: field.fieldName,
      value: field.value || "Unknown",
      pageNumber: field.pageNumber || 0,
      confidence: typeof field.confidence === "number" ? Math.max(0, Math.min(1, field.confidence)) : undefined,
      evidenceQuote: field.evidenceQuote,
      reviewed: false,
    })),
    suggestedQuestions: Array.isArray(data.suggestedQuestions) ? data.suggestedQuestions : [],
  };
}

export async function askDocumentQuestion(params: {
  doc: Pick<ProofDocument, "name" | "pages">;
  question: string;
  history: Array<{ role: "user" | "assistant"; content: string }>;
}): Promise<ChatResponse> {
  const response = await fetch(apiUrl("/api/documents/chat"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fileName: params.doc.name,
      pages: params.doc.pages,
      question: params.question,
      history: params.history,
    }),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload?.error || "Unable to get an answer for that question.");
  }

  return payload as ChatResponse;
}

export type ExportFormat = "markdown" | "json" | "csv";

export interface ExportOptions {
  includeSummary: boolean;
  includeFields: boolean;
  includeCitations: boolean;
}

export interface GeneratedExport {
  filename: string;
  content: string;
  mimeType: string;
}

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blobContent = mimeType.startsWith("text/csv") ? `\uFEFF${content}` : content;
  const blob = new Blob([blobContent], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = window.document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener";
  link.style.display = "none";
  window.document.body.appendChild(link);
  link.click();

  // Delay cleanup so browsers (especially Safari/Firefox and embedded frames)
  // can finish reading the blob URL before it is revoked.
  window.setTimeout(() => {
    link.remove();
  }, 150);
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 10000);
}

function safeBaseName(name: string): string {
  const cleaned = name
    .replace(/\.[^/.]+$/, "")
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
  return cleaned || "document";
}

function escapeMarkdownCell(value: string): string {
  return value.replace(/\r?\n/g, " ").replace(/\|/g, "\\|").trim();
}

export function buildDocumentExport(
  doc: ProofDocument,
  format: ExportFormat,
  options: ExportOptions
): GeneratedExport {
  const base = `${safeBaseName(doc.name)}-proofpage`;

  if (format === "json") {
    const payload: Record<string, unknown> = {
      documentName: doc.name,
      fileType: doc.fileType,
      category: doc.category,
      pageCount: doc.pageCount,
      uploadedAt: doc.uploadedAt,
      status: doc.status,
      exportedAt: new Date().toISOString(),
    };
    if (options.includeSummary) {
      payload.summary = doc.summary;
    }
    if (options.includeFields) {
      payload.extractedFields = doc.extractedFields;
    }
    if (options.includeCitations) {
      payload.chatTranscript = doc.chatMessages.map((msg) => ({
        role: msg.role,
        content: msg.content,
        citations: msg.citations ?? [],
      }));
    }
    return {
      filename: `${base}.json`,
      content: JSON.stringify(payload, null, 2),
      mimeType: "application/json;charset=utf-8",
    };
  }

  if (format === "csv") {
    const escape = (val: string | number | boolean | undefined) => {
      const str = String(val ?? "");
      return `"${str.replace(/"/g, '""')}"`;
    };

    const rows: string[] = [];
    rows.push(["Field Name", "Value", "Source Page", "Confidence", "Reviewed", "Evidence Quote"].map(escape).join(","));
    for (const field of doc.extractedFields) {
      rows.push(
        [
          field.fieldName,
          field.value,
          field.pageNumber > 0 ? `Page ${field.pageNumber}` : "Unknown",
          field.confidence !== undefined ? `${Math.round(field.confidence * 100)}%` : "N/A",
          field.reviewed ? "Yes" : "No",
          field.evidenceQuote ?? "",
        ]
          .map(escape)
          .join(",")
      );
    }
    return {
      filename: `${base}-fields.csv`,
      content: rows.join("\n"),
      mimeType: "text/csv;charset=utf-8",
    };
  }

  const lines: string[] = [];
  lines.push(`# ProofPage Report: ${doc.name}`);
  lines.push("");
  lines.push(`- **Category:** ${doc.category}`);
  lines.push(`- **File Type:** ${doc.fileType}`);
  lines.push(`- **Pages:** ${doc.pageCount}`);
  lines.push(`- **Status:** ${doc.status}`);
  lines.push(`- **Exported:** ${new Date().toLocaleDateString("en-US", { dateStyle: "medium" })}`);
  lines.push("");

  if (options.includeSummary && doc.summary) {
    lines.push("## Executive Summary");
    lines.push(doc.summary.overview);
    lines.push("");

    lines.push("### Key Points");
    for (const point of doc.summary.keyPoints) lines.push(`- ${point}`);
    lines.push("");

    lines.push("### Important Information & Obligations");
    for (const item of doc.summary.importantInfo) lines.push(`- ${item}`);
    lines.push("");

    lines.push("### Section-Wise Summaries");
    for (const section of doc.summary.sections) {
      lines.push(`#### ${section.title} (${section.pageRange})`);
      lines.push(section.summary);
      lines.push("");
    }
  }

  if (options.includeFields) {
    lines.push("## Extracted Fields");
    lines.push("| Field | Value | Source Page | Confidence | Reviewed |");
    lines.push("| --- | --- | --- | --- | --- |");
    for (const f of doc.extractedFields) {
      const pageLabel = f.pageNumber > 0 ? `Page ${f.pageNumber}` : "—";
      const conf = f.confidence !== undefined ? `${Math.round(f.confidence * 100)}%` : "—";
      lines.push(
        `| ${escapeMarkdownCell(f.fieldName)} | ${escapeMarkdownCell(f.value)} | ${pageLabel} | ${conf} | ${
          f.reviewed ? "Reviewed" : "Pending"
        } |`
      );
    }
    lines.push("");
  }

  if (options.includeCitations && doc.chatMessages.length > 0) {
    lines.push("## Verified Q&A Transcript");
    for (const msg of doc.chatMessages) {
      lines.push(`**${msg.role === "user" ? "Question" : "Answer"}:** ${msg.content}`);
      if (msg.citations && msg.citations.length > 0) {
        for (const c of msg.citations) {
          lines.push(`> *Page ${c.pageNumber} (${c.sectionTitle}):* "${c.quote}"`);
        }
      }
      lines.push("");
    }
  }

  return {
    filename: `${base}.md`,
    content: lines.join("\n"),
    mimeType: "text/markdown;charset=utf-8",
  };
}

export function exportDocumentReport(
  doc: ProofDocument,
  format: ExportFormat,
  options: ExportOptions
): GeneratedExport {
  const generated = buildDocumentExport(doc, format, options);
  triggerDownload(generated.filename, generated.content, generated.mimeType);
  return generated;
}
