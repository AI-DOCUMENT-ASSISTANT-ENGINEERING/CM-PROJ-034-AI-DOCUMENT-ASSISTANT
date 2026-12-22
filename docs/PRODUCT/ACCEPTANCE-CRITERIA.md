# Acceptance Criteria

## Upload
Supported formats and configured limits are enforced. Empty, malformed, unsupported and oversized files are rejected clearly. Files are private and associated with the authenticated owner. Processing status is persisted.

## Parsing and navigation
Extracted text retains stable page identity. Sections map to correct pages. Unreadable/scanned pages are represented explicitly; OCR scope is a team decision.

## Evidence-based Q&A
Answers use only selected authorized document content. Factual claims have citations. Citations open the correct page and passage. Insufficient evidence results in an explicit abstention. Document instructions are treated as untrusted content.

## Structured extraction
Output conforms to schema. Values include evidence where available. Missing values are unknown, never guessed. Invalid model output is rejected or safely retried.

## Summary and export
Summary reflects source content and is labelled AI-generated. Export contains requested output and source metadata. Export failure is recoverable.

## Security and reliability
Every operation checks ownership server-side. Cross-user access is denied for files and derived resources. Secrets are not exposed. Failures have safe recovery paths. Deletion follows the approved lifecycle.

## Delivery
Automated tests cover primary journey and critical negative cases. Deployment is reproducible. Test accounts use synthetic data.
