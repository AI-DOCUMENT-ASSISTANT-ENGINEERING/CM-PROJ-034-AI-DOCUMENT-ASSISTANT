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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isDocumentCategory(value: unknown): value is DocumentCategory {
  return value === "Legal" || value === "Financial" || value === "Operations" || value === "Research";
}

async function readJsonResponse(response: Response, operation: string): Promise<Record<string, unknown>> {
  const body = await response.text();
  let payload: unknown;

  try {
    payload = JSON.parse(body);
  } catch {
    if (!response.ok) {
      throw new Error(`${operation} failed (HTTP ${response.status}).`);
    }
    throw new Error("The AI service returned an invalid response.");
  }

  if (!response.ok) {
    const error = isRecord(payload) ? payload.error : undefined;
    const message = typeof error === "string"
      ? error
      : isRecord(error) && typeof error.message === "string"
        ? error.message
        : undefined;
    throw new Error(message || `${operation} failed (HTTP ${response.status}).`);
  }

  if (!isRecord(payload)) {
    throw new Error("The AI service returned an invalid response.");
  }

  return payload;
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

function isAnalyzeResponse(value: Record<string, unknown>): value is Record<string, unknown> & AnalyzeResponse {
  const summary = value.summary;
  if (
    !isRecord(summary) ||
    typeof summary.overview !== "string" ||
    !isStringArray(summary.keyPoints) ||
    !isStringArray(summary.importantInfo) ||
    !Array.isArray(summary.sections) ||
    !summary.sections.every(
      (section) =>
        isRecord(section) &&
        typeof section.title === "string" &&
        typeof section.pageRange === "string" &&
        typeof section.pageNumber === "number" &&
        typeof section.summary === "string"
    ) ||
    !Array.isArray(value.extractedFields) ||
    !value.extractedFields.every(
      (field) =>
        isRecord(field) &&
        typeof field.fieldName === "string" &&
        typeof field.value === "string" &&
        typeof field.pageNumber === "number" &&
        (field.confidence === undefined || typeof field.confidence === "number") &&
        (field.evidenceQuote === undefined || typeof field.evidenceQuote === "string")
    ) ||
    !isStringArray(value.suggestedQuestions)
  ) {
    return false;
  }

  return isDocumentCategory(value.category);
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

  const payload = await readJsonResponse(response, "Document analysis");
  if (!isAnalyzeResponse(payload)) {
    throw new Error("The AI service returned an incomplete analysis.");
  }

  const data = payload;
  return {
    category: data.category,
    summary: data.summary,
    extractedFields: data.extractedFields.map((field, index) => ({
      id: `field-${Date.now()}-${index}`,
      fieldName: field.fieldName,
      value: field.value || "Unknown",
      pageNumber: field.pageNumber,
      confidence: typeof field.confidence === "number" ? Math.max(0, Math.min(1, field.confidence)) : undefined,
      evidenceQuote: field.evidenceQuote,
      reviewed: false,
    })),
    suggestedQuestions: data.suggestedQuestions,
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

  const payload = await readJsonResponse(response, "Question");
  if (
    typeof payload.answer !== "string" ||
    !Array.isArray(payload.citations)
  ) {
    throw new Error("The AI service returned an incomplete answer.");
  }

  const citations: Citation[] = payload.citations.map((citation) => {
    if (!isRecord(citation)) {
      throw new Error("The AI service returned an invalid citation.");
    }
    const pageNumber = citation.pageNumber ?? citation.page_number;
    if (
      typeof pageNumber !== "number" ||
      !Number.isInteger(pageNumber) ||
      pageNumber < 1 ||
      typeof citation.quote !== "string"
    ) {
      throw new Error("The AI service returned an invalid citation.");
    }
    return {
      pageNumber,
      sectionTitle: typeof citation.sectionTitle === "string"
        ? citation.sectionTitle
        : "Source passage",
      quote: citation.quote,
    };
  });

  const answerAvailable = typeof payload.answerAvailable === "boolean"
    ? payload.answerAvailable
    : typeof payload.insufficient_evidence === "boolean"
      ? !payload.insufficient_evidence
      : undefined;
  if (answerAvailable === undefined) {
    throw new Error("The AI service returned an incomplete answer.");
  }

  return {
    answerAvailable,
    answer: payload.answer,
    citations,
    suggestedFollowUps: isStringArray(payload.suggestedFollowUps)
      ? payload.suggestedFollowUps
      : [],
  };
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
