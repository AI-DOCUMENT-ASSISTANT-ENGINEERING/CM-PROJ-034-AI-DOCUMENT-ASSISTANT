# Architecture Overview

**Status:** Logical architecture aligned to the agreed standard stack. Supporting infrastructure and provider choices remain open until recorded in an ADR.

## Standard application stack

- **Web client:** Next.js.
- **Application API:** Node.js + Express.js.
- **Persistence:** MongoDB.

## Logical components

1. **Next.js web client** — dashboard, navigation, upload experience, document viewer, Q&A, extraction, summaries and export.
2. **Express API on Node.js** — authentication and authorization enforcement, input validation, business logic, orchestration and stable application interfaces.
3. **Document domain service** — metadata lifecycle, upload policy, storage references and deletion.
4. **Processing worker** — parsing, page mapping, section detection, chunking and indexing. Execution/queue approach remains to be selected.
5. **Retrieval service** — relevant chunks scoped to authorized document IDs.
6. **AI orchestration** — bounded prompts, structured output validation, Q&A/extraction/summary workflows.
7. **MongoDB persistence** — identities/references, document metadata, pages, chunks or index metadata, queries, citations, extracted fields and job states as finalized in the data model.
8. **Private file storage** — originals and exports with scoped access. Provider and implementation are not yet selected; do not assume MongoDB is the binary-file store.
9. **Observability** — redacted logs, metrics and operational events.

## Trust boundaries

Browser input, uploaded bytes, extracted text and model output are untrusted. The Express API is the authorization boundary. UI hiding is not access control. AI credentials stay server-side. Storage is private by default. Every document and derived record must be scoped to an authorized owner.

## Processing flow

Upload → validate → store privately → create MongoDB record → enqueue/process → parse → persist page data → chunk → index → ready.

## Q&A flow

Authenticate → authorize document access → validate question → retrieve scoped chunks → bounded context → model → validate output → persist citations → return answer.

## Quality attributes

Security, traceability, correctness, maintainability, accessibility, reliability, cost awareness and reproducible deployment.

## Decisions still required

Runtime and framework versions, package manager, API conventions, MongoDB hosting/indexing, authentication, private object storage, job queue/worker, parser/OCR, retrieval/index strategy, AI provider/model, hosting, observability and CI/CD. Record decisions in ADRs before they become implementation assumptions.
