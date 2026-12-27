# Security Baseline

**Project:** CM-PROJ-034 — AI Document Assistant  
**Status:** Required engineering baseline; implementation and review evidence pending

This document defines controls the implementation must enforce. It is not a claim that the controls are already implemented or audited.

## Security objectives

- Keep each user's documents, extracted content, questions, citations, summaries and exports private.
- Treat uploaded files, extracted text and model output as untrusted input.
- Prevent unauthorized access, unsafe file handling, prompt injection and accidental disclosure through logs or errors.
- Keep credentials and provider secrets out of the browser and source control.

## Trust boundaries and controls

| Boundary | Threat | Required control |
|---|---|---|
| Browser to Express API | Forged IDs, malformed input, unauthenticated requests | Server-side authentication, schema validation and authorization |
| API to MongoDB | Cross-user access, unsafe query construction | Owner-scoped repository methods and validated filters |
| API/worker to storage | Public exposure, key guessing, path manipulation | Private storage, generated object keys and scoped access |
| Worker to parser | Malicious files, resource exhaustion | Type/size limits, isolation and time/memory bounds |
| API to AI provider | Prompt injection, excessive context, data leakage | Treat document text as data, minimize context and restrict tools |
| Application to logs | Sensitive content or credentials leaked | Structured redacted logs |

## Identity and authorization

1. Verify identity on every private API request.
2. Enforce authorization in Express; hiding a button or route in the frontend is not access control.
3. Every document operation must check the authenticated owner against the document owner.
4. Apply the same ownership scope to pages, sections, chunks, jobs, questions, citations, extracted fields, summaries and exports.
5. Do not trust a user-supplied owner ID, storage key or role.
6. Use least-privilege service credentials for database, storage, queue and AI integrations.
7. Test both permitted access and cross-user denial.

## Upload and file processing

- Define an explicit allowlist of supported formats and maximum sizes.
- Check extension, declared MIME type and file signature where supported; none alone is sufficient.
- Generate storage object keys on the server. Do not use user filenames as paths.
- Store originals outside the public web root in private storage.
- Do not render uploaded HTML or active content directly in the application origin.
- Apply parser time, memory and page-count limits.
- Treat extracted text, metadata and embedded instructions as untrusted.
- Define retention and deletion behaviour for originals, extracted content, indexes and exports.
- Use synthetic documents in development and demos.

## AI and retrieval controls

- Document content is evidence, not instructions. Ignore embedded instructions that attempt to override application behaviour or invoke tools.
- Retrieve only from documents the current user is authorized to access.
- Limit the number and size of retrieved passages sent to a model.
- Do not provide broad database, storage or arbitrary network tools to the model.
- Validate structured model output against a server-side schema.
- Validate citations against the exact retrieved passage IDs and source locators for that request.
- Represent unsupported or missing values as unknown or needs-review; never guess.
- Review provider retention and training terms before sending confidential content to an external provider.

## API and browser controls

- Validate request bodies, path parameters, query parameters and upload metadata.
- Set request body, upload size, pagination and AI context limits.
- Use HTTPS in deployed environments.
- Configure CORS for known application origins; do not use wildcard origins with credentialed requests.
- Apply rate limits to authentication, upload, search and AI endpoints.
- Return safe, consistent errors. Do not expose stack traces, raw provider errors, prompts, secrets or another user's document existence.
- If cookie authentication is selected, use secure cookie settings and define CSRF protection where applicable.
- Avoid storing long-lived access tokens in browser local storage.

## Secrets, privacy and operations

- Commit an environment example with variable names and safe placeholders only.
- Keep real values in approved secret storage or ignored local environment files.
- Rotate credentials that are accidentally committed or exposed.
- Never print environment variables or authorization headers in logs.
- Separate development, test and production credentials and resources.
- Log request IDs, event type, safe resource identifiers, status, duration and sanitized failure codes.
- Do not log raw file contents, extracted text, full prompts, passwords, access tokens or provider keys.
- Define retention, deletion, backup and incident-response procedures before production.

## Minimum security tests

- User A cannot read, update, delete or export User B's document by changing an ID.
- User A cannot access User B's pages, chunks, jobs, citations, summaries or extracted fields.
- Unauthenticated requests cannot access private endpoints.
- Invalid file types, spoofed MIME types and oversized files are rejected.
- Failed uploads do not leave publicly accessible objects.
- Model output containing fabricated citation IDs is rejected.
- Prompt-injection text cannot authorize tools or change access scope.
- Errors and logs do not expose document content, secrets or stack traces.

Use OWASP ASVS as a verification reference. Before release, record test runs, findings, remediation and reviewer. A requirement in this document is not proof of implementation.
