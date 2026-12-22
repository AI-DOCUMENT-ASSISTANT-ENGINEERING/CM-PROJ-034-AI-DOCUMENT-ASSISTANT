# Security Baseline

## Identity and authorization
Authenticate private API requests. Enforce owner/role checks server-side for every document and derived resource. Deny by default. Test IDOR and cross-user access through IDs, URLs and storage references.

## Upload security
Allowlist supported formats; verify signatures, not just extension/MIME. Enforce size/page/processing limits. Generate opaque storage keys. Consider malware scanning, decompression limits and parser sandboxing. Keep originals private; never render active uploaded content as trusted UI.

## Secrets
Keep AI, database, storage and auth secrets server-side. Commit placeholders only. Rotate exposed credentials and use least privilege/separate environment credentials.

## AI security
Treat document text and model output as untrusted. Defend against prompt injection and cross-tenant retrieval leakage. Validate structured output/citations. Bound prompt, tool, output, rate and cost. Do not give model calls arbitrary database/storage access.

## Privacy and application security
Minimize data; redact tokens, document text and personal data from logs; define retention/deletion. Consider CSRF, XSS, SSRF, injection, CORS, secure cookies, session expiry, rate limits, dependency vulnerabilities and security headers based on selected stack.

Use OWASP ASVS as a verification reference. Define incident response before production.
