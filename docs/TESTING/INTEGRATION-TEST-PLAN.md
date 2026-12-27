# Integration and Quality Test Plan

**Project:** CM-PROJ-034 — AI Document Assistant  
**Status:** Test plan; execution pending implementation  
**Owner:** System Architecture, Integration & Quality

This plan defines how the complete application will be verified once the frontend, API and processing modules are available. Unit tests in individual modules do not replace end-to-end verification.

## Quality gates

| Gate | Required evidence | Release rule |
|---|---|---|
| Contract validation | Frontend/backend agreement on request, response and error schemas | No unresolved breaking mismatch |
| Module tests | Tests for validation, domain rules and repositories | Required checks pass |
| API integration | API tested against isolated database and storage adapters | Authentication, ownership and lifecycle checks pass |
| Processing integration | Upload-to-ready flow with synthetic files | Page content and status are correct |
| AI evidence | Q&A/extraction checked against known source passages | Citations resolve; unsupported claims are not presented as supported |
| Security | Cross-user, upload and prompt-injection tests | No critical/high unresolved issue |
| End-to-end | Main user journey tested in browser | Critical path passes |
| Release readiness | Build, environment, migration, rollback and deployment checks | No release blocker |

## Test environment and fixtures

- Use a dedicated test database and isolated storage location.
- Use synthetic documents with known text, page numbers, headings and expected answers.
- Include a valid small document, a multi-page document, an unsupported file, an oversized file and a malformed file.
- Create two test identities, User A and User B, to verify isolation.
- Do not use real customer or personal documents in automated tests.
- Keep fixtures deterministic and version-controlled where licensing permits.

## Core integration scenarios

### Authentication and ownership

1. An unauthenticated user requests a private document; access is denied.
2. User A uploads a document and can read its metadata and pages.
3. User B requests User A's document ID; private content and existence information are not disclosed.
4. User B attempts to access derived pages, jobs, chunks, citations, summaries and exports; access is denied.
5. User A deletes their document; it becomes inaccessible and cleanup is tracked.

### Upload and processing

1. Submit a valid supported file.
2. Verify the API returns a document ID and processing status without waiting for full parsing.
3. Verify the original is stored privately and the database stores an opaque key.
4. Verify the worker extracts expected page text and page numbering.
5. Verify sections and chunks preserve source locators.
6. Verify the document becomes ready only after required steps complete.
7. Retry a job and confirm no duplicate pages, chunks or user-visible results.
8. Simulate parser/storage failure and verify safe failure state and retry behaviour.

### Search and navigation

1. Retrieve pages and sections for an owned, ready document.
2. Search returns only matching content from the authorized document scope.
3. Every result includes a stable page/chunk locator.
4. Empty search results return a valid empty response.
5. A non-ready document returns a stable not-ready response.

### Questions and citations

1. Ask a question whose answer appears in a known passage.
2. Verify the answer cites the correct page and source passage.
3. Ask a question whose answer is absent.
4. Verify the response indicates insufficient evidence rather than inventing an answer.
5. Submit a response fixture with an unknown citation ID.
6. Verify the API rejects the invalid citation.
7. Attempt retrieval against another user's document and verify authorization blocks it before retrieval.

### Extraction, summaries, export and deletion

1. Extract fields from a fixture with known values; verify evidence locators.
2. Verify missing fields are unknown or needs-review, not guessed.
3. Verify summary source references resolve to stored pages/chunks.
4. Create an export for an owned document and verify download authorization.
5. Verify expired or revoked export links cannot be reused.
6. Delete a document and verify originals, derived records, indexes and exports follow the approved deletion policy.
7. Simulate partial cleanup failure and verify the document remains inaccessible while cleanup can be retried.

## API contract checks

For each endpoint, verify HTTP method, route, authentication requirement, request validation, response schema, stable error code, request ID, pagination bounds, ownership enforcement and idempotency behaviour. Confirm errors contain no stack traces, secrets or private data.

The machine-readable OpenAPI specification should become the contract source after routes and schemas are ratified.

## Non-functional checks

- **Performance:** record upload acceptance time, processing duration, search latency and Q&A latency against agreed fixtures.
- **Reliability:** retry jobs, restart workers and simulate provider timeouts.
- **Accessibility:** keyboard navigation, labels, focus states and readable error messages.
- **Responsive behaviour:** test the primary workflow on mobile and desktop.
- **Observability:** trace request IDs and safe job failure codes without logging document content.
- **Resource limits:** verify upload size, parser limits, request limits and rate limits.

Set numeric performance targets after expected file sizes, deployment resources and usage assumptions are agreed.

## Defect severity

- **Blocker:** data exposure, cross-user access, data loss, fabricated evidence presented as verified, or inability to complete the primary journey.
- **High:** core feature fails with no safe workaround, or a security control is missing.
- **Medium:** important non-core behaviour is broken or recoverability is poor.
- **Low:** cosmetic or minor usability issue with no material impact.

Blocker and high-severity defects must be resolved before release.

## Evidence and exit criteria

For each run, record commit SHA, environment, scenario/command, date, pass/fail result, defect links and reviewer. Keep screenshots or sanitized logs where useful. Never attach real user documents, tokens or sensitive content.

Release criteria:
- All critical user journeys pass.
- All ownership and security scenarios pass.
- Citation validation and insufficient-evidence behaviour pass.
- No blocker or high-severity defect remains open.
- Required build, lint, type and automated test checks pass in CI.
- Deployment and rollback steps are documented and rehearsed.
- Test evidence is linked to the release candidate.

**Current execution status: Not run.** Application implementation and a runnable test environment must exist before these scenarios can be reported as passed.
