# API Contract — Proposed

Transport, routing and serialization framework are pending. This document defines resource behavior, not a finalized OpenAPI specification.

## Conventions
- Version API routes once routing is selected (e.g. /api/v1).
- JSON request/response unless binary streaming is required.
- Authenticate private operations and authorize ownership on every resource.
- Use stable machine-readable error codes and request/correlation IDs.
- Validate inputs and bound pagination, file size and AI request size.
- Use idempotency keys for long-running job creation where appropriate.

## Conceptual operations
| Operation | Purpose |
|---|---|
| POST /documents | Validate/upload document and create processing record |
| GET /documents | Owner-scoped list, filters and pagination |
| GET /documents/{id} | Owner-scoped metadata/status |
| DELETE /documents/{id} | Confirm and orchestrate deletion |
| GET /documents/{id}/pages | Page metadata/text |
| GET /documents/{id}/sections | Section navigation |
| GET /documents/{id}/search | Search and return page/chunk locators |
| POST /documents/{id}/questions | Evidence-grounded answer and citations |
| POST /documents/{id}/extractions | Schema-constrained values and unknown states |
| POST /documents/{id}/summaries | Summary and source metadata |
| GET /documents/{id}/jobs/{jobId} | Processing status and safe error |
| POST /exports | Create authorized export job |
| GET /exports/{id} | Owner-scoped export status/download |

## Illustrative error envelope
```json
{
  "error": {
    "code": "DOCUMENT_NOT_READY",
    "message": "This document is still being processed.",
    "request_id": "opaque-correlation-id",
    "retryable": true
  }
}
```

## Illustrative Q&A response
```json
{
  "query_id": "opaque-id",
  "answer": "The answer supported by the document.",
  "insufficient_evidence": false,
  "citations": [{
    "citation_id": "opaque-id",
    "page_number": 3,
    "chunk_id": "opaque-id",
    "quote": "Short supporting passage"
  }]
}
```

Never return stack traces, provider credentials, internal prompts or another user's resource existence. Frontend/backend contributors must jointly approve route names, pagination, error semantics, upload transport and status transitions. Maintain a machine-readable OpenAPI contract after stack selection.
