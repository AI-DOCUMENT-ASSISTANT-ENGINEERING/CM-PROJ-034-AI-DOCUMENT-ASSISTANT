# Implementation Architecture Blueprint

**Project:** AI Document Assistant  
**Status:** Proposed implementation baseline — team review required  
**Branch:** `architecture/step-1-system-blueprint`  
**Stack constraint:** Next.js, Node.js + Express.js, MongoDB

This document turns the logical architecture into an implementation plan. It does not silently select paid providers or credentials. Items marked **TEAM DECISION** must be agreed before the affected integration is implemented.

## 1. Architecture at a glance

Use a modular application architecture with a separately executable processing worker:

- **Web application (Next.js):** presentation, navigation, upload experience and document workspace. It calls the API and never connects directly to MongoDB, private file storage or AI providers.
- **Application API (Express):** the only public application boundary. It authenticates requests, authorizes resource ownership, validates input, applies business rules and coordinates services.
- **Domain modules:** documents, processing, retrieval, questions, extraction, summaries and exports. Keep these as clear modules within the backend initially; do not split into microservices without a demonstrated scaling or ownership need.
- **Processing worker (Node.js):** handles long-running parsing, OCR if required, chunking, indexing, AI jobs and exports outside the request-response lifecycle. It may share backend domain code but runs as a separate process.
- **MongoDB:** stores application metadata and derived structured records. It is not the default location for uploaded binary files.
- **Private object storage:** stores original files and generated exports. Provider is a **TEAM DECISION**. Store opaque object keys in MongoDB, not public URLs.
- **External adapters:** authentication, file storage, parser/OCR, queue, retrieval/index and AI provider integrations sit behind interfaces so providers can change without rewriting domain logic.

## 2. Component ownership and boundaries

| Component | Owns | Must not own |
|---|---|---|
| Next.js web | UI state, form validation for usability, rendering, API client | Authorization decisions, provider secrets, direct database access |
| Express API | Authentication verification, authorization, request validation, resource lifecycle, API responses | Long-running parsing or AI work inside normal HTTP requests |
| Document module | Document metadata, ownership, upload/delete lifecycle | Parsing implementation details |
| Processing worker | Parsing, page mapping, section detection, chunking, indexing and job retries | Public user-facing authorization decisions |
| Retrieval module | Search over chunks constrained to authorized document scope | Unrestricted collection-wide search |
| AI orchestration | Prompt construction, bounded context, structured output validation and evidence mapping | Trusting model output as verified fact |
| MongoDB repositories | Persistence and query constraints | Public file delivery |
| Storage adapter | Private file put/get/delete and short-lived access where approved | Public-by-default object access |

Modules communicate through documented service interfaces and persisted job records. Avoid importing another module's internal repository or mutating its collections directly.

## 3. Request and processing flows

### A. Upload and processing

1. Browser submits an upload request to the API.
2. API verifies identity, checks file type/size policy and creates an upload/document record.
3. File is written to private storage through the storage adapter.
4. API records the opaque storage key and creates a processing job.
5. Worker claims the job, validates its state, parses the file and produces page-level text.
6. Worker persists pages, sections and chunks; indexing follows the selected retrieval strategy.
7. Worker marks the document `ready`, or records a safe failure code and marks it `failed`.
8. Browser polls or later subscribes to the document/job status using an owner-scoped API route.

The upload endpoint should not wait for full parsing or AI processing to finish.

### B. Evidence-grounded question answering

1. Browser sends a question for a document (or an explicitly supported document set).
2. API verifies the caller owns or is authorized to access every requested document.
3. API rejects documents that are not ready and validates question length.
4. Retrieval searches only within the authorized document scope.
5. AI orchestration receives bounded retrieved passages with page/chunk identifiers.
6. Model output is validated; citations must resolve to retrieved source passages.
7. API returns the answer, an insufficient-evidence indicator and citation metadata.

A model response without resolvable evidence must not be presented as document-grounded.

### C. Extraction, summary and export

Treat each as a bounded job when processing may exceed a normal request. Persist job status and result metadata. Extraction must represent missing or unsupported values explicitly (for example `unknown` or `needs_review`); do not fabricate values. Exports are private, owner-scoped and preferably time-limited.

## 4. API baseline

Use versioned JSON routes under `/api/v1`. Keep route naming and schemas in the API contract and maintain a machine-readable OpenAPI document once frontend/backend contributors ratify the details.

Core resource groups:

- `/documents`: create/upload, list, get and delete.
- `/documents/:documentId/pages`: page navigation/content.
- `/documents/:documentId/sections`: section navigation.
- `/documents/:documentId/search`: scoped search.
- `/documents/:documentId/questions`: Q&A.
- `/documents/:documentId/extractions`: structured extraction.
- `/documents/:documentId/summaries`: summaries.
- `/documents/:documentId/jobs/:jobId`: processing status.
- `/exports` and `/exports/:exportId`: export creation and status/download.

All private resource routes must enforce ownership server-side. Use one consistent error envelope with a stable `code`, safe `message`, `request_id` and `retryable` flag. Never expose stack traces, secrets, internal prompts or whether another user's private document exists.

## 5. Data ownership and invariants

- A user owns documents; every page, section, chunk, job, query, citation, extraction, summary and export must be traceable to that owner through its document or owner reference.
- Every repository query for private data must include the relevant owner/document scope, not just an object ID.
- Use stable IDs and UTC timestamps.
- Enforce uniqueness for page number within a document and idempotency keys for retried job creation.
- A job transition must be validated; terminal jobs must not silently return to queued.
- Deletion must define what happens to originals, derived records, indexes and exports. Implement deletion as an orchestrated lifecycle, not a single metadata delete.
- Do not log uploaded text, questions containing sensitive content, access tokens or provider secrets.

## 6. Long-running jobs and reliability

Use a queue/worker abstraction for parsing, OCR, indexing, AI generation and export. **TEAM DECISION:** select the queue mechanism after deployment/runtime constraints are known. Until then, keep job creation and job execution behind interfaces; do not couple domain code to a particular queue vendor.

Minimum job states: `queued`, `processing`, `completed`, `failed`, `cancelled`.

Workers must support bounded retries, idempotent processing, safe failure codes and observable attempt counts. Duplicate delivery must not create duplicate pages/chunks or duplicate user-visible results.

## 7. Security baseline

- Verify authentication on the server for every private API request.
- Authorize ownership/access for every document and derived resource.
- Keep AI, database and storage credentials server-side and out of source control.
- Validate MIME type and file signature where possible; enforce upload size limits.
- Store originals and exports privately; issue short-lived access only after authorization.
- Treat uploaded files, extracted text and model output as untrusted input.
- Defend against prompt injection by treating document content as data, not instructions; restrict tools and context to the authorized request.
- Apply rate limits and request-size limits to upload and AI endpoints.
- Redact logs and return safe errors.

## 8. Decisions that require team agreement

| Decision | Recommended direction | Status |
|---|---|---|
| Backend shape | Modular Express application plus separately run worker | Proposed |
| API prefix | `/api/v1` | Proposed |
| File storage | Private object storage behind adapter; not public URLs | Required direction; provider open |
| Authentication | Managed or self-hosted provider integrated through middleware | Provider open |
| Job queue | Queue abstraction with retries and idempotency | Mechanism open |
| Parsing/OCR | Adapter supporting the agreed initial file types; OCR only if required | Provider/library open |
| Retrieval | Start with document-scoped chunk retrieval; choose vector/full-text strategy after evaluation | Strategy open |
| AI provider/model | Server-side adapter with structured output validation | Provider/model open |
| Hosting/CI | Select after deployment constraints, secrets and budget are known | Open |
| File policy | Explicit supported types, max size, retention and deletion policy | Team must define |

No contributor should independently hard-code an unresolved provider choice into the domain layer. Record accepted choices as Architecture Decision Records (ADRs).

## 9. Parallel implementation agreements

Before feature integration, frontend and backend contributors must agree on:

1. Exact request and response JSON schemas for each endpoint.
2. Authentication mechanism and how the web client sends credentials.
3. Upload transport, supported formats and size limits.
4. Document/job status names and allowed transitions.
5. Pagination, sorting and filtering conventions.
6. Error codes and frontend retry behavior.
7. Citation shape and page-number conventions.
8. Deletion, retention and export access behavior.

Use mock responses or a generated OpenAPI client so frontend work can proceed before the backend is complete.

## 10. Definition of architecture-ready

- [ ] Frontend, API, worker, persistence and storage boundaries accepted by the team.
- [ ] Upload, processing, Q&A and export flows agreed.
- [ ] API request/response and error schemas ratified by frontend and backend owners.
- [ ] Logical data model reviewed against actual feature requirements.
- [ ] Authentication, storage, queue, parser/OCR, retrieval and AI provider decisions recorded as ADRs.
- [ ] Ownership, deletion, logging and prompt-injection controls reviewed.
- [ ] OpenAPI contract and sample payloads available to all contributors.

**Important:** This blueprint is a proposed baseline, not evidence that the application has been implemented, integrated, tested or deployed. Update its status only after the team reviews and accepts the relevant decisions.
