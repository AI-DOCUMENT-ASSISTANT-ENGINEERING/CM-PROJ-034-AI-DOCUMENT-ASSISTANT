export type ProcessingStatus = "Uploading" | "Processing" | "Completed" | "Failed";

export type DocumentCategory = "Legal" | "Financial" | "Operations" | "Research";

export type SupportedFileType = "PDF" | "TXT" | "MD" | "CSV" | "JSON";

export interface DocumentPage {
  pageNumber: number;
  title: string;
  content: string;
}

export interface DocumentSection {
  id: string;
  title: string;
  pageNumber: number;
}

export interface SectionSummary {
  title: string;
  pageRange: string;
  pageNumber: number;
  summary: string;
}

export interface DocumentSummary {
  overview: string;
  keyPoints: string[];
  importantInfo: string[];
  sections: SectionSummary[];
}

export interface ExtractedField {
  id: string;
  fieldName: string;
  value: string;
  pageNumber: number;
  confidence?: number;
  evidenceQuote?: string;
  reviewed: boolean;
}

export interface Citation {
  pageNumber: number;
  sectionTitle: string;
  quote: string;
}

export interface ChatMessageItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  answerAvailable?: boolean;
  citations?: Citation[];
  suggestedFollowUps?: string[];
  error?: boolean;
}

export interface ProofDocument {
  id: string;
  name: string;
  fileType: SupportedFileType;
  category: DocumentCategory;
  sizeBytes: number;
  uploadedAt: string;
  status: ProcessingStatus;
  uploadProgress: number;
  errorMessage?: string;
  pageCount: number;
  pages: DocumentPage[];
  sections: DocumentSection[];
  summary: DocumentSummary | null;
  summaryLoading?: boolean;
  summaryError?: string;
  extractedFields: ExtractedField[];
  suggestedQuestions: string[];
  chatMessages: ChatMessageItem[];
  isSamplePreview?: boolean;
  lastReviewedAt?: string;
}

export interface ActiveHighlight {
  pageNumber: number;
  quote: string;
  label?: string;
  triggeredAt: number;
}

export type WorkspaceView = "library" | "viewer" | "summaries" | "extractions";

export type InspectorTab = "chat" | "summary" | "fields";

export type LibraryLayout = "grid" | "list";
