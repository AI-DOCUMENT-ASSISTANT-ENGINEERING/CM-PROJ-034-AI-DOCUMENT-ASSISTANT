# System Design

**Project:** CM-PROJ-034 — AI Document Assistant  
**Status:** Proposed design baseline; review required  
**Stack:** Next.js, Node.js + Express.js, MongoDB

This document describes the runtime structure proposed for the application. It remains provider-neutral where infrastructure has not yet been selected. Changes to shared boundaries or security rules should be reviewed and recorded in an ADR.

## 1. Design goals

- **Evidence:** answers, summaries and extracted fields must be traceable to source pages or passages.
- **Isolation:** every private resource is checked against the authenticated owner on the server.
- **Reliability:** long-running work must survive request timeouts and be safe to retry.
- **Modularity:** provider integrations sit behind interfaces; domain logic should not depend on a specific vendor.
- **Operational clarity:** failures and request IDs must be observable without logging private document content.

## 2. Runtime topology

    User browser
        |
        v
    Next.js web application
        | HTTPS / JSON
        v
    Express API  <------> Authentication adapter
        |
        +------ Document domain ------> MongoDB
        |             |
        |             +---------------> Private file storage
        |
        +------ Question / extraction / summary services
        |             |
        |             +---------------> Document-scoped retrieval
        |             |                         |
        |             |                         +--> MongoDB
        |             |
        |             +---------------> AI provider adapter
        |
        +------ Job queue adapter <---- Processing worker
                                           |
                                           +--> Parser / OCR adapter
                                           +--> MongoDB
                                           +--> Private file storage

The diagram shows logical dependencies, not a final deployment topology. Queue, object storage, parser/OCR, authentication and AI providers remain selection points until approved.

## 3. Component responsibilities

| Component | Owns | Must not own |
|---|---|---|
| Next.js web | Pages, UI state, accessibility, API client, upload interaction | Authorization, provider secrets, direct MongoDB access |
| Express API | Request validation, authentication verification, authorization, orchestration, response format | Long-running parsing inside an HTTP request |
| Document domain | Document lifecycle, ownership checks, metadata, deletion orchestration | Parser-specific implementation |
| Processing worker | Parsing jobs, page mapping, sections, chunks, indexing, retries | Public request authentication |
| Retrieval service | Search restricted to authorized document scope; return source locators | Unrestricted global search |
| AI orchestration | Prompt assembly, bounded context, structured output validation, evidence checks | Treating model output as trusted evidence |
| Persistence layer | MongoDB reads/writes and indexes through repositories | Public file delivery |
| Storage adapter | Private original/export file operations | Public-by-default file URLs |

The API is the only public application boundary. The browser must not connect directly to the database, storage provider or model provider.

## 4. Upload and processing flow

1. Browser submits a file to the API.
2. API authenticates the user and validates file policy, type and size.
3. API stores the original through the private storage adapter using a server-generated object key.
4. API creates the document record and a processing job.
5. API returns an accepted response with document and job identifiers; it does not wait for parsing to finish.
6. Worker claims the job, reads the private object and invokes the parser/OCR adapter.
7. Worker persists page-aware text, sections and chunks with stable source locators.
8. Worker updates the document to ready only after required processing succeeds.
9. Browser requests status through an owner-scoped API route.

A failed storage write must not leave a document marked queued. A failed processing job must store a safe failure code and retryability state.

## 5. Evidence-grounded Q&A flow

1. Browser submits a question and document identifier.
2. API authenticates the user and verifies ownership before retrieval.
3. API confirms the document is ready and validates question length.
4. Retrieval searches only within the authorized document scope.
5. AI orchestration sends bounded passages with stable page/chunk identifiers.
6. The model returns a structured answer and proposed citations.
7. API validates every citation against the passages retrieved for that request.
8. API returns the answer, evidence status and validated citation metadata.

A model-generated page number alone is not evidence. Citations that do not resolve to retrieved source passages must be rejected. If the source does not support an answer, return an insufficient-evidence result.

## 6. Proposed document lifecycle

| State | Meaning | Allowed next states |
|---|---|---|
| uploading | Upload record exists; transfer not confirmed | queued, failed |
| queued | Original stored and processing is waiting | processing, failed, cancelled |
| processing | Worker has claimed the job | ready, failed, queued through controlled retry |
| ready | Required extraction and indexing completed | deleting |
| failed | Processing stopped with a safe failure code | queued through explicit retry, deleting |
| deleting | Deletion workflow is in progress | deleted |
| deleted | Resource is inaccessible and cleanup is complete | none |

State transitions must be validated in the service layer. Workers need a lease or equivalent concurrency control. Duplicate job delivery must not create duplicate pages, chunks or user-visible results.

## 7. Persistence boundaries

MongoDB stores application records and derived structured data. Original binary documents and generated exports belong in private file storage unless a separate approved decision says otherwise.

Repository methods for private resources should accept owner/document scope explicitly. Avoid fetching a private record by ID alone and relying on the frontend to establish ownership.

## 8. Failure behaviour

| Failure | Expected behaviour |
|---|---|
| Invalid or oversized upload | Reject with a stable validation code |
| Storage write fails | Do not mark queued; clean up partial state |
| Worker crashes | Expired lease allows safe retry |
| Parser cannot read file | Mark failed with safe code; keep diagnostics in protected logs |
| AI provider unavailable | Return retryable service error; do not fabricate an answer |
| No supporting passages | Return insufficient evidence and no fabricated citations |
| Cross-user resource ID | Return a non-disclosing not-found/forbidden response according to policy |
| Partial deletion failure | Keep resource inaccessible and retry cleanup |

## 9. Decisions still open

Authentication provider and session strategy; private storage provider; queue and worker hosting; supported file formats and parser/OCR; retrieval index strategy; AI provider/model; hosting, regions, CI/CD, monitoring and retention policy.

Each decision needs an ADR covering options, trade-offs, owner, approval and implementation impact. Until then, code should depend on interfaces rather than vendor-specific APIs.
