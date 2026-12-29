import type { DocumentPage, DocumentSection, SupportedFileType } from "../types/document";

export const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

export const SUPPORTED_EXTENSIONS: Record<string, SupportedFileType> = {
  pdf: "PDF",
  txt: "TXT",
  md: "MD",
  markdown: "MD",
  csv: "CSV",
  json: "JSON",
};

export const ACCEPT_ATTRIBUTE = ".pdf,.txt,.md,.markdown,.csv,.json";

export interface FileValidationResult {
  valid: boolean;
  fileType?: SupportedFileType;
  error?: string;
}

export function validateDocumentFile(file: File): FileValidationResult {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const fileType = SUPPORTED_EXTENSIONS[ext];

  if (!fileType) {
    return {
      valid: false,
      error: `Unsupported file type ".${ext || "unknown"}". Upload PDF, TXT, MD, CSV, or JSON files.`,
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: "This file is empty. Please choose a document with readable content.",
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `File exceeds the 15 MB limit (${formatFileSize(file.size)}).`,
    };
  }

  return { valid: true, fileType };
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function inferCategoryFromName(name: string): "Legal" | "Financial" | "Operations" | "Research" {
  const lower = name.toLowerCase();
  if (/contract|agreement|msa|nda|policy|legal|terms|lease|clause|compliance/.test(lower)) {
    return "Legal";
  }
  if (/invoice|receipt|revenue|budget|q[1-4]|financial|tax|ledger|audit|forecast|p&l|cost/.test(lower)) {
    return "Financial";
  }
  if (/playbook|runbook|sop|soc|incident|security|ops|handbook|onboarding|manual|guide/.test(lower)) {
    return "Operations";
  }
  return "Research";
}

function buildSectionsFromPages(pages: DocumentPage[]): DocumentSection[] {
  const sections: DocumentSection[] = [];
  const seen = new Set<string>();

  for (const page of pages) {
    const candidateLines = page.content
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const heading =
      candidateLines.find((line) => /^#{1,3}\s+/.test(line)) ||
      candidateLines.find((line) => /^\d+(\.\d+)?\s+[A-Z][A-Za-z0-9\s,&:-]{3,56}$/.test(line));

    const cleanTitle = heading
      ? heading.replace(/^#{1,3}\s+/, "").trim()
      : page.title || `Page ${page.pageNumber}`;

    const key = `${cleanTitle}-${page.pageNumber}`;
    if (!seen.has(key)) {
      seen.add(key);
      sections.push({
        id: `sec-${page.pageNumber}`,
        title: cleanTitle.slice(0, 64),
        pageNumber: page.pageNumber,
      });
    }
  }

  return sections;
}

function paginatePlainText(rawText: string, fileName: string): DocumentPage[] {
  const normalized = rawText.replace(/\r\n/g, "\n").trim();
  if (!normalized) {
    return [{ pageNumber: 1, title: fileName, content: "No readable text could be extracted from this file." }];
  }

  // Respect explicit form-feed breaks first.
  if (normalized.includes("\f")) {
    return normalized
      .split("\f")
      .map((chunk) => chunk.trim())
      .filter(Boolean)
      .map((content, idx) => ({
        pageNumber: idx + 1,
        title: extractFirstHeading(content) || `Page ${idx + 1}`,
        content,
      }));
  }

  // Split markdown documents by H1/H2 when reasonable.
  const blocks = normalized.split(/\n{2,}/);
  const pages: DocumentPage[] = [];
  let buffer = "";
  const targetChars = 1750;

  for (const block of blocks) {
    const startsNewMajorSection = /^#{1,2}\s+/.test(block.trim()) && buffer.length > 450;
    if ((buffer.length + block.length > targetChars && buffer.length > 350) || startsNewMajorSection) {
      pages.push({
        pageNumber: pages.length + 1,
        title: extractFirstHeading(buffer) || `Page ${pages.length + 1}`,
        content: buffer.trim(),
      });
      buffer = block;
    } else {
      buffer = buffer ? `${buffer}\n\n${block}` : block;
    }
  }

  if (buffer.trim()) {
    pages.push({
      pageNumber: pages.length + 1,
      title: extractFirstHeading(buffer) || `Page ${pages.length + 1}`,
      content: buffer.trim(),
    });
  }

  return pages;
}

function extractFirstHeading(text: string): string | undefined {
  const firstLines = text.split("\n").slice(0, 4);
  for (const line of firstLines) {
    const trimmed = line.trim();
    if (/^#{1,3}\s+/.test(trimmed)) {
      return trimmed.replace(/^#{1,3}\s+/, "").slice(0, 56);
    }
    if (/^\d+(\.\d+)?\s+[A-Z]/.test(trimmed) && trimmed.length <= 60) {
      return trimmed;
    }
  }
  return undefined;
}

async function parsePdfFile(file: File): Promise<DocumentPage[]> {
  const pdfjsLib = await import("pdfjs-dist");
  pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: buffer });
  const pdf = await loadingTask.promise;
  const pages: DocumentPage[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();

    let lastY: number | null = null;
    const lines: string[] = [];
    let currentLine = "";

    for (const item of textContent.items) {
      if (!("str" in item)) continue;
      const y = Array.isArray(item.transform) ? Math.round(item.transform[5]) : null;
      if (lastY !== null && y !== null && Math.abs(y - lastY) > 6) {
        if (currentLine.trim()) lines.push(currentLine.trim());
        currentLine = item.str;
      } else {
        currentLine = currentLine ? `${currentLine} ${item.str}` : item.str;
      }
      lastY = y;
    }
    if (currentLine.trim()) lines.push(currentLine.trim());

    const content = lines.join("\n").replace(/[ \t]{2,}/g, " ").trim();
    pages.push({
      pageNumber: i,
      title: extractFirstHeading(content) || `Page ${i}`,
      content: content || "[Scanned or image-only page — no embedded text layer detected.]",
    });
  }

  return pages;
}

export async function parseUploadedDocument(
  file: File,
  fileType: SupportedFileType
): Promise<{ pages: DocumentPage[]; sections: DocumentSection[] }> {
  let pages: DocumentPage[];

  if (fileType === "PDF") {
    pages = await parsePdfFile(file);
  } else {
    const rawText = await file.text();
    const formattedText =
      fileType === "JSON"
        ? (() => {
            try {
              return JSON.stringify(JSON.parse(rawText), null, 2);
            } catch {
              return rawText;
            }
          })()
        : rawText;
    pages = paginatePlainText(formattedText, file.name);
  }

  const sections = buildSectionsFromPages(pages);
  return { pages, sections };
}
