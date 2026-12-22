# Architecture Overview

**Status:** Proposed logical architecture. Framework, database, hosting, parser, queue, storage and model provider are pending team agreement.

## Logical components
1. Web client — dashboard, upload, viewer, Q&A, extraction, summary and export.
2. Application API — authentication, authorization, validation, orchestration and stable contracts.
3. Document domain service — metadata lifecycle, upload policy, storage references and deletion.
4. Processing worker — parsing, page mapping, section detection, chunking and indexing.
5. Retrieval service — relevant chunks scoped to authorized document IDs.
6. AI orchestration — bounded prompts, structured output validation, Q&A/extraction/summary workflows.
7. Persistence — identities, documents, pages, chunks, queries, citations, fields and job states.
8. Private file storage — originals and exports with scoped access.
9. Observability — redacted logs, metrics and operational events.

## Trust boundaries
Browser input, uploaded bytes, extracted text and model output are untrusted. API is the authorization boundary. UI hiding is not access control. AI credentials stay server-side. Storage is private by default.

## Processing flow
Upload → validate → store privately → create record → enqueue → parse → persist pages → chunk → index → ready.

## Q&A flow
Authenticate → authorize → validate question → retrieve scoped chunks → bounded context → model → validate output → persist citations → return answer.

## Quality attributes
Security, traceability, correctness, maintainability, accessibility, reliability, cost awareness and reproducible deployment.

## Decisions to record
Runtime/framework, package manager, API style, database, object storage, job queue, parser/OCR, retrieval/index strategy, model provider, auth, hosting, observability and CI.
