# Logical Data Model

This is a logical model, not finalized SQL. Physical types, indexes, constraints and provider-specific policies follow the database ADR.

## Entities and key attributes
- **User/Identity:** id, auth_subject (unique external identity subject if applicable), created_at, updated_at.
- **Document:** id, owner_id, original_filename, media_type, byte_size, checksum, private storage_key, status, page_count, safe failure_code, created_at, updated_at, deleted_at.
- **DocumentPage:** id, document_id, page_number (1-based), extracted_text, extraction_status, optional page metadata/source geometry. Unique(document_id, page_number).
- **DocumentSection:** id, document_id, title, start_page, end_page, hierarchy/path.
- **DocumentChunk:** id, document_id, page_id or page range, ordinal, text, source offsets/locator, optional token count and index reference.
- **ProcessingJob:** id, document_id, job_type, status, attempt_count, idempotency_key, started_at, completed_at, safe error code.
- **Query:** id, document_id, user_id, question, status, answer, non-secret model metadata, timestamps.
- **Citation:** id, query_id, document_id, page_id, chunk_id, quote/source span or offsets, relevance metadata.
- **ExtractedField:** id, document_id, requested schema/key, structured value, status (extracted | unknown | needs_review | failed), evidence locator, optional confidence metadata.
- **Summary:** id, document_id, summary_type, content, source page/chunk references, generation metadata, created_at.
- **Export:** id, owner_id, document_id, export_type, private storage_key, status, expires_at, created_at.

## Relationships and invariants
One user owns many documents. A document has pages, sections, chunks, jobs, queries, fields, summaries and exports. Every derived record is reachable through an authorized owning document/owner. Foreign keys and deletion policy must be explicit. No orphan chunks/citations/exports after completed deletion. Store timestamps consistently (UTC recommended). Never store secrets or unnecessary raw prompts/responses; never log document text.

## Open questions
Retention, hard vs soft delete, versioning/re-upload, multi-document queries, page numbering for non-PDF formats and retention of originals after processing.
