"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Download,
  FileText,
  Home,
  LayoutGrid,
  Table2,
  UploadCloud,
  X,
} from "lucide-react";
import { AIChat } from "./AIChat";
import { DeleteConfirmation } from "./DeleteConfirmation";
import { CategoryIcon, formatShortDate } from "./DocumentCard";
import { DocumentList } from "./DocumentList";
import { DocumentUpload, type UploadQueueItem } from "./DocumentUpload";
import { DocumentViewer } from "./DocumentViewer";
import { ExportDialog } from "./ExportDialog";
import { ExtractedFields } from "./ExtractedFields";
import { ProfileAvatar } from "./ProfileAvatar";
import { ProfileDialog } from "./ProfileDialog";
import { RightActivityRail } from "./RightActivityRail";
import { SummaryPanel } from "./SummaryPanel";
import { DockIconButton, SplitHeadline } from "./reactbits/ReactBits";
import { CATEGORY_STYLES, SAMPLE_PREVIEW_DOCUMENTS } from "../data/sampleDocuments";
import { analyzeDocumentWithAI, askDocumentQuestion } from "../lib/api";
import {
  inferCategoryFromName,
  parseUploadedDocument,
  validateDocumentFile,
} from "../lib/fileParser";
import type {
  ActiveHighlight,
  ChatMessageItem,
  Citation,
  DocumentCategory,
  ExtractedField,
  InspectorTab,
  LibraryLayout,
  ProcessingStatus,
  ProofDocument,
  SupportedFileType,
  WorkspaceView,
} from "../types/document";
import {
  DEFAULT_WORKSPACE_PROFILE,
  isWorkspaceProfile,
  type WorkspaceProfile,
} from "../types/profile";

const STORAGE_KEY = "proofpage_documents_v1";
const PROFILE_STORAGE_KEY = "proofpage_profile_v1";

interface ToastMessage {
  id: string;
  tone: "success" | "error";
  text: string;
}

function loadInitialDocuments(): ProofDocument[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return SAMPLE_PREVIEW_DOCUMENTS;
    const parsed = JSON.parse(raw) as ProofDocument[];
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return SAMPLE_PREVIEW_DOCUMENTS;
  } catch {
    return SAMPLE_PREVIEW_DOCUMENTS;
  }
}

function loadInitialProfile(): WorkspaceProfile {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return DEFAULT_WORKSPACE_PROFILE;
    const parsed: unknown = JSON.parse(raw);
    if (!isWorkspaceProfile(parsed)) return DEFAULT_WORKSPACE_PROFILE;

    return {
      displayName: parsed.displayName.trim().slice(0, 60) || DEFAULT_WORKSPACE_PROFILE.displayName,
      role: parsed.role.trim().slice(0, 80) || DEFAULT_WORKSPACE_PROFILE.role,
      avatarDataUrl: parsed.avatarDataUrl,
    };
  } catch {
    return DEFAULT_WORKSPACE_PROFILE;
  }
}

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function ProofPageMark() {
  return (
    <svg viewBox="0 0 32 32" className="h-7 w-7 text-[#171615]" aria-hidden="true">
      <rect x="6" y="4" width="20" height="24" rx="5" fill="currentColor" />
      <rect x="11" y="10" width="10" height="2.4" rx="1.2" fill="#fcf9f7" />
      <rect x="11" y="15" width="7" height="2.4" rx="1.2" fill="#f0c9cf" />
      <circle cx="20.5" cy="21" r="2.6" fill="#c0ebd8" />
    </svg>
  );
}

export function ProofPageApp() {
  const [documents, setDocuments] = useState<ProofDocument[]>(SAMPLE_PREVIEW_DOCUMENTS);
  const [profile, setProfile] = useState<WorkspaceProfile>(DEFAULT_WORKSPACE_PROFILE);
  const [hasHydrated, setHasHydrated] = useState(false);
  const [view, setView] = useState<WorkspaceView>("library");
  const [selectedDocId, setSelectedDocId] = useState<string>(
    SAMPLE_PREVIEW_DOCUMENTS[0]?.id ?? ""
  );
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [zoom, setZoom] = useState<number>(100);
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>("chat");
  const [activeHighlight, setActiveHighlight] = useState<ActiveHighlight | null>(null);

  // Library filters
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"All" | DocumentCategory>("All");
  const [fileTypeFilter, setFileTypeFilter] = useState<"All" | SupportedFileType>("All");
  const [statusFilter, setStatusFilter] = useState<"All" | ProcessingStatus>("All");
  const [libraryLayout, setLibraryLayout] = useState<LibraryLayout>("grid");

  // Upload state
  const [uploadPanelOpen, setUploadPanelOpen] = useState(false);
  const [uploadQueue, setUploadQueue] = useState<UploadQueueItem[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [chatLoadingDocId, setChatLoadingDocId] = useState<string | null>(null);

  // Dialogs & feedback
  const [exportTarget, setExportTarget] = useState<ProofDocument | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProofDocument | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const toastTimerRef = useRef<number | null>(null);

  const showToast = (tone: "success" | "error", text: string) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: String(Date.now()), tone, text });
    toastTimerRef.current = window.setTimeout(() => setToast(null), 4200);
  };

  useEffect(() => {
    const loaded = loadInitialDocuments();
    // Restore localStorage after hydration to keep server and browser markup consistent.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDocuments(loaded);
    setSelectedDocId(loaded[0]?.id ?? "");
    setHasHydrated(true);
  }, []);

  useEffect(() => {
    const loadedProfile = loadInitialProfile();
    // Load the browser-only profile after hydration to preserve server-rendered markup.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProfile(loadedProfile);
  }, []);

  useEffect(() => {
    if (!hasHydrated) return;
    try {
      const compactDocs = documents.map((d) => ({
        ...d,
        summaryLoading: false,
      }));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(compactDocs));
    } catch {
      // Ignore storage quota warnings cleanly.
    }
  }, [documents, hasHydrated]);

  const selectedDoc = useMemo(
    () => documents.find((d) => d.id === selectedDocId) ?? documents[0] ?? null,
    [documents, selectedDocId]
  );

  const filteredDocuments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return documents.filter((doc) => {
      if (categoryFilter !== "All" && doc.category !== categoryFilter) return false;
      if (fileTypeFilter !== "All" && doc.fileType !== fileTypeFilter) return false;
      if (statusFilter !== "All" && doc.status !== statusFilter) return false;
      if (q && !doc.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [documents, searchQuery, categoryFilter, fileTypeFilter, statusFilter]);

  const activeUploadCount = uploadQueue.filter(
    (item) => item.status === "Uploading" || item.status === "Processing"
  ).length;

  const updateDocument = (docId: string, updater: (doc: ProofDocument) => ProofDocument) => {
    setDocuments((prev) => prev.map((doc) => (doc.id === docId ? updater(doc) : doc)));
  };

  const handleSaveProfile = (nextProfile: WorkspaceProfile): boolean => {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(nextProfile));
      setProfile(nextProfile);
      showToast("success", "Profile updated in this browser.");
      return true;
    } catch {
      showToast("error", "Could not save your profile. Try a smaller photo or free browser storage.");
      return false;
    }
  };

  const runAiAnalysis = async (doc: ProofDocument) => {
    updateDocument(doc.id, (d) => ({
      ...d,
      summaryLoading: true,
      summaryError: undefined,
    }));

    try {
      const result = await analyzeDocumentWithAI(doc);
      updateDocument(doc.id, (d) => ({
        ...d,
        category: result.category || d.category,
        summary: result.summary,
        extractedFields: result.extractedFields,
        suggestedQuestions: result.suggestedQuestions,
        summaryLoading: false,
        summaryError: undefined,
      }));
      showToast("success", `AI summary and fields ready for "${doc.name}".`);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to run AI analysis.";
      updateDocument(doc.id, (d) => ({
        ...d,
        summaryLoading: false,
        summaryError: message,
      }));
      showToast("error", message);
    }
  };

  const handleFilesSelected = async (files: File[]) => {
    const errors: string[] = [];
    const accepted: Array<{ file: File; fileType: SupportedFileType }> = [];

    for (const file of files) {
      const check = validateDocumentFile(file);
      if (!check.valid || !check.fileType) {
        errors.push(`${file.name}: ${check.error}`);
      } else {
        accepted.push({ file, fileType: check.fileType });
      }
    }

    if (errors.length > 0) {
      setValidationErrors((prev) => [...errors, ...prev].slice(0, 5));
    }

    if (accepted.length === 0) return;

    setUploadPanelOpen(true);

    for (const { file, fileType } of accepted) {
      const id = `doc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const initialCategory = inferCategoryFromName(file.name);

      setUploadQueue((prev) => [
        {
          id,
          name: file.name,
          sizeBytes: file.size,
          status: "Uploading",
          progress: 22,
        },
        ...prev,
      ]);

      const draftDoc: ProofDocument = {
        id,
        name: file.name,
        fileType,
        category: initialCategory,
        sizeBytes: file.size,
        uploadedAt: new Date().toISOString(),
        status: "Uploading",
        uploadProgress: 22,
        pageCount: 1,
        pages: [],
        sections: [],
        summary: null,
        extractedFields: [],
        suggestedQuestions: [],
        chatMessages: [],
        isSamplePreview: false,
      };

      setDocuments((prev) => [draftDoc, ...prev]);

      try {
        await new Promise((r) => setTimeout(r, 180));
        setUploadQueue((prev) =>
          prev.map((q) => (q.id === id ? { ...q, status: "Processing", progress: 64 } : q))
        );
        updateDocument(id, (d) => ({ ...d, status: "Processing", uploadProgress: 64 }));

        const { pages, sections } = await parseUploadedDocument(file, fileType);

        const completedDoc: ProofDocument = {
          ...draftDoc,
          status: "Completed",
          uploadProgress: 100,
          pageCount: pages.length,
          pages,
          sections,
          suggestedQuestions: [
            "What are the main takeaways in this document?",
            "List any key dates, figures, or obligations mentioned.",
            "Are there any risks or missing details I should review?",
          ],
        };

        setUploadQueue((prev) =>
          prev.map((q) => (q.id === id ? { ...q, status: "Completed", progress: 100 } : q))
        );
        updateDocument(id, () => completedDoc);
        setSelectedDocId(id);
        setCurrentPage(1);

        showToast(
          "success",
          `"${file.name}" was parsed locally. AI analysis requires a connected backend.`
        );
      } catch (err) {
        const message = err instanceof Error ? err.message : "Could not parse document.";
        setUploadQueue((prev) =>
          prev.map((q) =>
            q.id === id ? { ...q, status: "Failed", progress: 100, error: message } : q
          )
        );
        updateDocument(id, (d) => ({
          ...d,
          status: "Failed",
          uploadProgress: 100,
          errorMessage: message,
        }));
        showToast("error", `Failed to parse "${file.name}": ${message}`);
      }
    }
  };

  const handleOpenDocument = (docId: string, targetTab?: InspectorTab, targetPage = 1) => {
    setSelectedDocId(docId);
    setCurrentPage(targetPage);
    setActiveHighlight(null);
    if (targetTab) setInspectorTab(targetTab);
    setView("viewer");
  };

  const handleJumpToCitation = (citation: Citation) => {
    const safePage = Math.max(1, Math.min(selectedDoc?.pageCount ?? 1, citation.pageNumber));
    setCurrentPage(safePage);
    setActiveHighlight({
      pageNumber: safePage,
      quote: citation.quote,
      label: citation.sectionTitle,
      triggeredAt: Date.now(),
    });
  };

  const handleJumpToField = (field: ExtractedField) => {
    if (field.pageNumber <= 0) return;
    setCurrentPage(field.pageNumber);
    setActiveHighlight({
      pageNumber: field.pageNumber,
      quote: field.evidenceQuote || field.value,
      label: field.fieldName,
      triggeredAt: Date.now(),
    });
  };

  const handleSendMessage = async (question: string) => {
    if (!selectedDoc || chatLoadingDocId) return;

    const userMsg: ChatMessageItem = {
      id: `u-${Date.now()}`,
      role: "user",
      content: question,
      timestamp: nowTimeLabel(),
    };

    const docId = selectedDoc.id;
    const priorHistory = selectedDoc.chatMessages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    updateDocument(docId, (d) => ({
      ...d,
      chatMessages: [...d.chatMessages, userMsg],
    }));
    setChatLoadingDocId(docId);

    try {
      const response = await askDocumentQuestion({
        doc: selectedDoc,
        question,
        history: priorHistory,
      });

      const assistantMsg: ChatMessageItem = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: response.answer,
        timestamp: nowTimeLabel(),
        answerAvailable: response.answerAvailable,
        citations: response.citations,
        suggestedFollowUps: response.suggestedFollowUps,
      };

      updateDocument(docId, (d) => ({
        ...d,
        chatMessages: [...d.chatMessages, assistantMsg],
      }));
    } catch (err) {
      const errorText = err instanceof Error ? err.message : "Failed to reach AI service.";
      const errorMsg: ChatMessageItem = {
        id: `e-${Date.now()}`,
        role: "assistant",
        content: errorText,
        timestamp: nowTimeLabel(),
        error: true,
      };
      updateDocument(docId, (d) => ({
        ...d,
        chatMessages: [...d.chatMessages, errorMsg],
      }));
      showToast("error", errorText);
    } finally {
      setChatLoadingDocId(null);
    }
  };

  const handleToggleReviewed = (docId: string, fieldId: string) => {
    updateDocument(docId, (d) => ({
      ...d,
      extractedFields: d.extractedFields.map((f) =>
        f.id === fieldId ? { ...f, reviewed: !f.reviewed } : f
      ),
    }));
  };

  const handleUpdateFieldValue = (docId: string, fieldId: string, value: string) => {
    updateDocument(docId, (d) => ({
      ...d,
      extractedFields: d.extractedFields.map((f) =>
        f.id === fieldId ? { ...f, value, reviewed: true } : f
      ),
    }));
    showToast("success", "Field value updated and marked reviewed.");
  };

  const handleConfirmDelete = (doc: ProofDocument) => {
    setDocuments((prev) => {
      const remaining = prev.filter((item) => item.id !== doc.id);
      if (selectedDocId === doc.id) {
        setSelectedDocId(remaining[0]?.id ?? "");
        setCurrentPage(1);
        setActiveHighlight(null);
        if (remaining.length === 0) setView("library");
      }
      return remaining;
    });
    setDeleteTarget(null);
    showToast("success", `Deleted "${doc.name}".`);
  };

  const resetFilters = () => {
    setSearchQuery("");
    setCategoryFilter("All");
    setFileTypeFilter("All");
    setStatusFilter("All");
  };

  const triggerUploadFocus = () => {
    setView("library");
    setUploadPanelOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#fcf9f7] text-[#171615]">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <div className="mx-auto flex min-h-screen max-w-[1520px] gap-4 p-3 pb-24 sm:p-5 lg:gap-5 lg:p-6 lg:pb-6">
          {/* Left Vertical Icon Rail matching attached template */}
          <aside
            aria-label="Primary navigation"
            className="hidden lg:flex w-[76px] shrink-0 flex-col items-center justify-between rounded-[30px] bg-[#f1ebe6] py-5 sticky top-6 h-[calc(100vh-3rem)]"
          >
            <div className="flex flex-col items-center gap-5">
              <button
                type="button"
                onClick={() => setView("library")}
                aria-label="ProofPage home"
                className="flex h-11 w-11 items-center justify-center rounded-2xl transition-transform hover:scale-105"
              >
                <ProofPageMark />
              </button>

              <DockIconButton
                label="Upload documents"
                badgeCount={activeUploadCount}
                onClick={triggerUploadFocus}
              >
                <UploadCloud className="h-[19px] w-[19px]" />
              </DockIconButton>
            </div>

            <nav className="flex flex-col items-center gap-3">
              <DockIconButton
                label="Document library"
                active={view === "library"}
                onClick={() => setView("library")}
              >
                <Home className="h-[19px] w-[19px]" />
              </DockIconButton>

              <DockIconButton
                label="Document viewer & AI chat"
                active={view === "viewer"}
                onClick={() => {
                  if (selectedDoc) setView("viewer");
                }}
              >
                <BookOpen className="h-[19px] w-[19px]" />
              </DockIconButton>

              <DockIconButton
                label="AI summaries"
                active={view === "summaries"}
                onClick={() => setView("summaries")}
              >
                <FileText className="h-[19px] w-[19px]" />
              </DockIconButton>

              <DockIconButton
                label="Extracted fields"
                active={view === "extractions"}
                onClick={() => setView("extractions")}
              >
                <Table2 className="h-[19px] w-[19px]" />
              </DockIconButton>
            </nav>

            <div className="flex flex-col items-center gap-3">
              <DockIconButton
                label="Export active report"
                onClick={() => selectedDoc && setExportTarget(selectedDoc)}
              >
                <Download className="h-[18px] w-[18px]" />
              </DockIconButton>

              <motion.button
                type="button"
                onClick={() => setProfileOpen(true)}
                aria-label={`Edit profile for ${profile.displayName}`}
                title="Edit profile"
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
                transition={{ duration: 0.16 }}
                className="rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171615]"
              >
                <ProfileAvatar profile={profile} size="small" />
              </motion.button>
            </div>
          </aside>

          {/* Main Workspace Content */}
          <main id="main-content" tabIndex={-1} className="flex-1 min-w-0">
            {view === "library" && (
              <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_336px] items-start">
                <div className="space-y-6 px-1 sm:px-2 lg:pt-2">
                  {/* Hero Header matching template */}
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div className="max-w-xl">
                      <p className="text-xs font-semibold tracking-wide text-[#857f79] mb-2">
                        ProofPage
                      </p>
                      <SplitHeadline
                        text="Verify every document"
                        className="font-display text-[clamp(2.15rem,3.6vw,3.35rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-[#171615]"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => setUploadPanelOpen((v) => !v)}
                      className="inline-flex items-center gap-2 rounded-full bg-[#171615] px-5 py-2.5 text-sm font-medium text-white transition-transform hover:bg-[#2c2a28] active:scale-[0.98] whitespace-nowrap shrink-0"
                    >
                      <UploadCloud className="h-4 w-4" />
                      {uploadPanelOpen ? "Hide uploader" : "Upload document"}
                    </button>
                  </div>

                  {/* Upload dropzone (toggled cleanly, always expanded when active uploads exist) */}
                  <AnimatePresence initial={false}>
                    {(uploadPanelOpen || uploadQueue.length > 0 || validationErrors.length > 0) && (
                      <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <DocumentUpload
                          onFilesSelected={handleFilesSelected}
                          queue={uploadQueue}
                          onDismissQueueItem={(id) =>
                            setUploadQueue((prev) => prev.filter((item) => item.id !== id))
                          }
                          validationErrors={validationErrors}
                          onClearValidationErrors={() => setValidationErrors([])}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Document Library */}
                  <DocumentList
                    documents={filteredDocuments}
                    totalCount={documents.length}
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    categoryFilter={categoryFilter}
                    onCategoryFilterChange={setCategoryFilter}
                    fileTypeFilter={fileTypeFilter}
                    onFileTypeFilterChange={setFileTypeFilter}
                    statusFilter={statusFilter}
                    onStatusFilterChange={setStatusFilter}
                    layout={libraryLayout}
                    onLayoutChange={setLibraryLayout}
                    onOpenDocument={(id) => handleOpenDocument(id, "chat", 1)}
                    onDeleteDocument={(doc) => setDeleteTarget(doc)}
                    onResetFilters={resetFilters}
                    onTriggerUpload={() => setUploadPanelOpen(true)}
                  />
                </div>

                {/* Right Contextual Activity Rail */}
                <div className="xl:sticky xl:top-6">
                  <RightActivityRail
                    profile={profile}
                    onOpenProfile={() => setProfileOpen(true)}
                    documents={documents}
                    onOpenDocument={(id) => handleOpenDocument(id, "chat", 1)}
                    onTriggerUpload={triggerUploadFocus}
                    onOpenExport={(doc) => setExportTarget(doc)}
                  />
                </div>
              </div>
            )}

            {view === "viewer" && (
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_390px] xl:h-[calc(100vh-3rem)]">
                {selectedDoc ? (
                  <>
                    <div className="min-h-0 flex flex-col">
                      <DocumentViewer
                        document={selectedDoc}
                        currentPage={currentPage}
                        onPageChange={setCurrentPage}
                        zoom={zoom}
                        onZoomChange={setZoom}
                        activeHighlight={activeHighlight}
                        onClearHighlight={() => setActiveHighlight(null)}
                        onBackToLibrary={() => setView("library")}
                        onOpenExport={() => setExportTarget(selectedDoc)}
                        onDelete={() => setDeleteTarget(selectedDoc)}
                      />
                    </div>

                    {/* Right AI Inspector Panel */}
                    <section
                      aria-label="Document intelligence inspector"
                      className="flex min-h-[540px] flex-col rounded-[30px] bg-[#f1ebe6] p-4 xl:min-h-0"
                    >
                      {/* Segmented tabs */}
                      <div
                        role="tablist"
                        aria-label="Inspector tabs"
                        className="mb-4 grid grid-cols-3 gap-1 rounded-full bg-white p-1"
                      >
                        {(
                          [
                            { id: "chat", label: "AI Chat" },
                            { id: "summary", label: "Summary" },
                            { id: "fields", label: "Fields" },
                          ] as const
                        ).map((tab) => {
                          const active = inspectorTab === tab.id;
                          return (
                            <button
                              key={tab.id}
                              type="button"
                              role="tab"
                              id={`inspector-tab-${tab.id}`}
                              aria-selected={active}
                              aria-controls="inspector-panel"
                              onClick={() => setInspectorTab(tab.id)}
                              className={`rounded-full px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                                active
                                  ? "bg-[#171615] text-white"
                                  : "text-[#5c5752] hover:text-[#171615]"
                              }`}
                            >
                              {tab.label}
                            </button>
                          );
                        })}
                      </div>

                      <div
                        id="inspector-panel"
                        role="tabpanel"
                        aria-labelledby={`inspector-tab-${inspectorTab}`}
                        className="flex-1 min-h-0 overflow-hidden flex flex-col"
                      >
                        {inspectorTab === "chat" && (
                          <AIChat
                            document={selectedDoc}
                            isLoading={chatLoadingDocId === selectedDoc.id}
                            onSendMessage={handleSendMessage}
                            onClearChat={() =>
                              updateDocument(selectedDoc.id, (d) => ({ ...d, chatMessages: [] }))
                            }
                            onJumpToCitation={handleJumpToCitation}
                          />
                        )}

                        {inspectorTab === "summary" && (
                          <SummaryPanel
                            document={selectedDoc}
                            onJumpToPage={(page) => setCurrentPage(page)}
                            onGenerateSummary={() => void runAiAnalysis(selectedDoc)}
                          />
                        )}

                        {inspectorTab === "fields" && (
                          <ExtractedFields
                            document={selectedDoc}
                            onJumpToField={handleJumpToField}
                            onToggleReviewed={(fieldId) =>
                              handleToggleReviewed(selectedDoc.id, fieldId)
                            }
                            onUpdateFieldValue={(fieldId, val) =>
                              handleUpdateFieldValue(selectedDoc.id, fieldId, val)
                            }
                          />
                        )}
                      </div>
                    </section>
                  </>
                ) : (
                  <div className="col-span-full flex flex-col items-center justify-center rounded-[28px] bg-white p-12 text-center">
                    <h2 className="font-display text-xl font-semibold text-[#171615]">
                      Select a document to start reading
                    </h2>
                    <p className="mt-2 max-w-sm text-sm text-[#5c5752]">
                      Upload or pick a document from your library to inspect pages, ask cited questions, and verify fields.
                    </p>
                    <button
                      type="button"
                      onClick={() => setView("library")}
                      className="mt-5 rounded-full bg-[#171615] px-5 py-2.5 text-sm font-medium text-white"
                    >
                      Go to library
                    </button>
                  </div>
                )}
              </div>
            )}

            {view === "summaries" && (
              <div className="space-y-6 px-1 sm:px-2 lg:pt-2">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-[#857f79] mb-1.5">AI Summaries</p>
                    <h1 className="font-display text-[clamp(1.9rem,3vw,2.75rem)] font-semibold tracking-[-0.025em] text-[#171615]">
                      Executive briefs across your files
                    </h1>
                  </div>
                  <button
                    type="button"
                    onClick={() => setView("library")}
                    className="rounded-full bg-[#f1ebe6] px-4 py-2 text-sm font-medium text-[#171615] hover:bg-[#e5dbd2]"
                  >
                    Back to library
                  </button>
                </div>

                {documents.length === 0 ? (
                  <div className="rounded-[26px] bg-white p-12 text-center text-sm text-[#5c5752]">
                    Upload documents to generate executive and section-wise summaries.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    {documents.map((doc) => {
                      const style = CATEGORY_STYLES[doc.category];
                      return (
                        <article
                          key={doc.id}
                          className="flex flex-col justify-between rounded-[26px] border border-[#e4ddd7] bg-white p-5"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-3">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${style.bg} text-[#171615]`}>
                                  <CategoryIcon category={doc.category} className="h-4 w-4" />
                                </span>
                                <div className="min-w-0">
                                  <h2 className="truncate font-display text-sm font-semibold text-[#171615]">
                                    {doc.name}
                                  </h2>
                                  <p className="text-xs text-[#857f79] tabular-nums">
                                    {doc.category} · {doc.pageCount} pages · {formatShortDate(doc.uploadedAt)}
                                  </p>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => setExportTarget(doc)}
                                aria-label={`Export ${doc.name}`}
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f1ebe6] text-[#171615] hover:bg-[#e5dbd2]"
                              >
                                <Download className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <p className="mt-4 text-sm leading-relaxed text-[#3a3734]">
                              {doc.summary
                                ? doc.summary.overview
                                : doc.summaryLoading
                                ? "Generating summary with AI..."
                                : "Summary not generated yet."}
                            </p>

                            {doc.summary && (
                              <ul className="mt-3 space-y-1.5 text-xs text-[#5c5752]">
                                {doc.summary.keyPoints.slice(0, 3).map((pt, i) => (
                                  <li key={i} className="flex items-start gap-2">
                                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#171615]" />
                                    <span>{pt}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>

                          <div className="mt-5 flex items-center justify-between pt-3 border-t border-[#f1ebe6]">
                            <button
                              type="button"
                              onClick={() => handleOpenDocument(doc.id, "summary", 1)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#171615] hover:underline underline-offset-4"
                            >
                              Open full summary
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </button>
                            {!doc.summary && !doc.summaryLoading && doc.status === "Completed" && (
                              <button
                                type="button"
                                onClick={() => void runAiAnalysis(doc)}
                                className="rounded-full bg-[#171615] px-3.5 py-1.5 text-xs font-medium text-white"
                              >
                                Generate
                              </button>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {view === "extractions" && (
              <div className="space-y-6 px-1 sm:px-2 lg:pt-2">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-[#857f79] mb-1.5">Structured Extraction</p>
                    <h1 className="font-display text-[clamp(1.9rem,3vw,2.75rem)] font-semibold tracking-[-0.025em] text-[#171615]">
                      Review extracted fields & sources
                    </h1>
                  </div>
                  <button
                    type="button"
                    onClick={() => setView("library")}
                    className="rounded-full bg-[#f1ebe6] px-4 py-2 text-sm font-medium text-[#171615] hover:bg-[#e5dbd2]"
                  >
                    Back to library
                  </button>
                </div>

                <div className="overflow-hidden rounded-[26px] border border-[#e4ddd7] bg-white">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#ece5df] text-xs font-medium text-[#857f79]">
                          <th className="px-5 py-3.5">Document</th>
                          <th className="px-4 py-3.5">Field</th>
                          <th className="px-4 py-3.5">Extracted value</th>
                          <th className="px-4 py-3.5">Source</th>
                          <th className="px-4 py-3.5">Confidence</th>
                          <th className="px-5 py-3.5 text-right">Review</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#f1ebe6]">
                        {documents.flatMap((doc) =>
                          doc.extractedFields.map((field) => {
                            const isUnknown = field.value.trim().toLowerCase() === "unknown";
                            return (
                              <tr key={`${doc.id}-${field.id}`} className="hover:bg-[#faf6f3]">
                                <td className="px-5 py-3">
                                  <button
                                    type="button"
                                    onClick={() => handleOpenDocument(doc.id, "fields", field.pageNumber || 1)}
                                    className="max-w-[200px] truncate text-left text-xs font-medium text-[#5c5752] hover:text-[#171615]"
                                  >
                                    {doc.name}
                                  </button>
                                </td>
                                <td className="px-4 py-3 text-xs font-medium text-[#2c2a28]">
                                  {field.fieldName}
                                </td>
                                <td className={`px-4 py-3 text-xs font-semibold ${isUnknown ? "italic text-[#857f79]" : "text-[#171615]"}`}>
                                  {isUnknown ? "Unknown" : field.value}
                                </td>
                                <td className="px-4 py-3 text-xs tabular-nums whitespace-nowrap">
                                  {field.pageNumber > 0 ? (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        handleOpenDocument(doc.id, "fields", field.pageNumber);
                                        setActiveHighlight({
                                          pageNumber: field.pageNumber,
                                          quote: field.evidenceQuote || field.value,
                                          label: field.fieldName,
                                          triggeredAt: Date.now(),
                                        });
                                      }}
                                      className="inline-flex items-center gap-0.5 font-medium text-[#171615] underline underline-offset-2"
                                    >
                                      Page {field.pageNumber}
                                      <ArrowUpRight className="h-3 w-3" />
                                    </button>
                                  ) : (
                                    <span className="text-[#857f79]">—</span>
                                  )}
                                </td>
                                <td className="px-4 py-3 font-mono text-xs text-[#5c5752] tabular-nums">
                                  {field.confidence !== undefined && !isUnknown
                                    ? `${Math.round(field.confidence * 100)}%`
                                    : "—"}
                                </td>
                                <td className="px-5 py-3 text-right">
                                  <button
                                    type="button"
                                    onClick={() => handleToggleReviewed(doc.id, field.id)}
                                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                                      field.reviewed
                                        ? "bg-[#e3f4ec] text-[#1d6a4c]"
                                        : "bg-[#f1ebe6] text-[#5c5752] hover:bg-[#e5dbd2]"
                                    }`}
                                  >
                                    <CheckCircle2 className="h-3 w-3" />
                                    {field.reviewed ? "Reviewed" : "Mark reviewed"}
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>

        {/* Mobile bottom navigation bar (< 15% height cap) */}
        <nav
          aria-label="Mobile navigation"
          className="mobile-nav fixed left-3 right-3 z-40 flex items-center justify-around rounded-full border border-[#e4ddd7] bg-[#f1ebe6]/95 px-2 py-2 shadow-lg backdrop-blur-md lg:hidden"
        >
          {(
            [
              { id: "library", label: "Library", icon: LayoutGrid },
              { id: "viewer", label: "Viewer", icon: BookOpen },
              { id: "summaries", label: "Summaries", icon: FileText },
              { id: "extractions", label: "Fields", icon: Table2 },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                aria-label={item.label}
                aria-current={active ? "page" : undefined}
                title={item.label}
                className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition-colors ${
                  active ? "bg-[#171615] text-white" : "text-[#5c5752]"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={triggerUploadFocus}
            aria-label="Upload document"
            title="Upload document"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#171615]"
          >
            <UploadCloud className="h-4 w-4" />
          </button>
          <motion.button
            type="button"
            onClick={() => setProfileOpen(true)}
            aria-label={`Edit profile for ${profile.displayName}`}
            title="Edit profile"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            transition={{ duration: 0.16 }}
            className="rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171615]"
          >
            <ProfileAvatar profile={profile} size="small" className="h-9 w-9 ring-0" />
          </motion.button>
        </nav>

        {/* Dialogs */}
        {profileOpen && (
          <ProfileDialog
            profile={profile}
            onClose={() => setProfileOpen(false)}
            onSave={handleSaveProfile}
          />
        )}

        <ExportDialog
          document={exportTarget}
          onClose={() => setExportTarget(null)}
          onExportSuccess={(msg) => showToast("success", msg)}
          onExportError={(msg) => showToast("error", msg)}
        />

        <DeleteConfirmation
          document={deleteTarget}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleConfirmDelete}
        />

        {/* Toast feedback */}
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 18 }}
              role="status"
              aria-live="polite"
              className={`fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2.5 rounded-full px-4 py-2.5 text-sm font-medium shadow-lg lg:bottom-6 ${
                toast.tone === "success"
                  ? "bg-[#171615] text-white"
                  : "bg-[#b4233c] text-white"
              }`}
            >
              {toast.tone === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#96d8bc]" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              <span className="max-w-[75vw] truncate">{toast.text}</span>
              <button
                type="button"
                onClick={() => setToast(null)}
                aria-label="Dismiss notification"
                className="ml-1 rounded-full p-0.5 hover:bg-white/15"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
