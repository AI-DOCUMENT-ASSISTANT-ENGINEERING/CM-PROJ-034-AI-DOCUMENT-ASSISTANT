# API Contract — Proposed Baseline

**Status:** Proposed contract for frontend/backend review. Routes and schemas become binding only after the affected contributors approve them and the OpenAPI document is generated from the agreed version.

## 1. Conventions

- Base path: \`/api/v1\`.
- JSON request and response bodies unless an upload or download requires binary streaming.
- Authentication is required for all private resources.
- The server derives the owner from the authenticated identity. Clients must not submit an authoritative owner ID.
- IDs are opaque strings. Timestamps use ISO 8601 UTC.
- List endpoints use bounded pagination; default and maximum page sizes must be configured centrally.
- Long-running operations return a job/resource identifier instead of holding the request open.
- Use an idempotency key for operations that create processing jobs or exports.
- Every response includes a request ID header or equivalent correlation value.

## 2. Common response shapes

### Error

    {
      "error": {
        "code": "DOCUMENT_NOT_READY",
        "message": "The document is still being processed.",
        "request_id": "opaque-request-id",
        "retryable": true
      }
    }

Messages are safe for users. Stack traces, provider responses, internal prompts, credentials and private resource existence must not be returned.

### Document

    {
      "id": "doc_opaque",
      "filename": "annual-report.pdf",
      "media_type": "application/pdf",
      "size_bytes": 123456,
      "status": "queued",
      "page_count": null,
      "created_at": "2026-12-27T10:00:00Z",
      "updated_at": "2026-12-27T10:00:00Z"
    }

The storage key and internal owner identifier are never returned to the browser.

### Job status

    {
      "id": "job_opaque",
      "document_id": "doc_opaque",
      "type": "document_processing",
      "status": "processing",
      "progress": null,
      "failure_code": null,
      "retryable": false,
      "created_at": "2026-12-27T10:00:00Z",
      "updated_at": "2026-12-27T10:01:00Z"
    }

Progress is optional; do not invent a percentage if the worker cannot measure it reliably.

## 3. Resource operations

| Method and route | Purpose | Expected result |
|---|---|---|
| POST /documents | Upload and register a document | 202 with document and job identifiers |
| GET /documents | List current user's documents | 200 with paginated items |
| GET /documents/{documentId} | Read document metadata/status | 200 |
| DELETE /documents/{documentId} | Start deletion workflow | 202 or 204 according to final deletion policy |
| GET /documents/{documentId}/pages | List page metadata/text | 200, owner-scoped |
| GET /documents/{documentId}/sections | List detected sections | 200, owner-scoped |
| GET /documents/{documentId}/search?q= | Search document content | 200 with page/chunk locators |
| POST /documents/{documentId}/questions | Ask a question | 200 with answer/evidence or insufficient evidence |
| POST /documents/{documentId}/extractions | Extract requested fields | 202 with job identifier if asynchronous |
| POST /documents/{documentId}/summaries | Generate a summary | 202 with job identifier if asynchronous |
| GET /documents/{documentId}/jobs/{jobId} | Read processing status | 200, owner-scoped |
| POST /exports | Create an export | 202 with export/job identifier |
| GET /exports/{exportId} | Read export status | 200, owner-scoped |
| GET /exports/{exportId}/download | Obtain authorized download | Short-lived authorized download response |

The upload transport, extraction/summarization sync behaviour, pagination format and deletion response must be ratified before implementation.

## 4. Question request and response

Request:

    {
      "question": "What were the main findings?",
      "options": {
        "max_citations": 5
      }
    }

Response:

    {
      "query_id": "query_opaque",
      "answer": "The document reports ...",
      "evidence_status": "supported",
      "citations": [
        {
          "citation_id": "citation_opaque",
          "page_number": 3,
          "chunk_id": "chunk_opaque",
          "quote": "Short supporting passage"
        }
      ]
    }

Allowed evidence statuses: supported, insufficient_evidence. A citation must resolve to a passage retrieved for this request and belong to the requested document. The model cannot create trusted citation identifiers.

## 5. Extraction result

    {
      "document_id": "doc_opaque",
      "fields": [
        {
          "key": "contract_start_date",
          "value": null,
          "status": "unknown",
          "evidence": null
        }
      ]
    }

Allowed field statuses: extracted, unknown, needs_review, failed. Values with status extracted must include a valid evidence locator. Unknown values must not be filled with guesses.

## 6. Validation and status codes

| HTTP status | Use |
|---|---|
| 200 | Successful read or synchronous operation |
| 202 | Accepted asynchronous operation |
| 400 | Malformed request |
| 401 | Missing or invalid authentication |
| 403 | Authenticated but not permitted, where policy chooses explicit denial |
| 404 | Resource unavailable or intentionally undisclosed |
| 409 | State conflict, duplicate or not-ready transition |
| 413 | Request/file too large |
| 415 | Unsupported media type |
| 422 | Valid syntax but invalid field/content semantics |
| 429 | Rate limit exceeded |
| 500 | Unexpected internal failure with safe response |
| 503 | Temporary dependency/service unavailability |

Use stable application error codes independent of HTTP message text. The exact status mapping must be implemented consistently and covered by tests.

## 7. Authorization requirements

Every operation involving a document or derived resource must verify access on the server. This includes pages, sections, search results, questions, citations, extraction jobs, summaries, exports and download links. Do not fetch by ID alone and rely on client-side filtering.

## 8. Contract governance

Before frontend/backend integration, agree on upload transport, authentication mechanism, request/response schemas, pagination, error codes, document/job states, citation shape and deletion semantics. Maintain an OpenAPI specification and representative fixtures after agreement. Breaking changes require coordinated review and an updated contract version where necessary.
