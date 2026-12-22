# Initial Threat Model

## Assets
Original uploads, extracted text, page/chunk indexes, questions/answers, citations, fields, summaries, exports, identities and credentials.

## Trust boundaries
Browser/API; API/database; API/private storage; worker/parser; orchestration/model provider; user document content/system instructions.

## Threats and controls
- IDOR/tenant leakage — server-side ownership checks and tenant-scoped retrieval.
- Malicious files/parser exploit — signature checks, limits, scanning/sandbox strategy and patched parsers.
- Prompt injection — document content remains untrusted data.
- Hallucinated citations — validate IDs against retrieved source records; abstain when unsupported.
- Secret exposure — server-only secrets, redacted logs, least privilege.
- Storage exposure — private buckets, scoped expiring access, opaque keys.
- DoS/cost abuse — file/page/token limits, quotas, rate limits and bounded retries.
- XSS — encode extracted content and sanitize explicitly supported rich rendering.
- Deletion gaps — lineage-aware deletion across originals and derived data.
- Supply chain — dependency review, lockfiles and vulnerability checks.

Map every threat to a test, mitigation and owner before release. Revisit when stack/providers/data flows change.
