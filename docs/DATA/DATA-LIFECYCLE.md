# Data Lifecycle and Retention

## Ingestion
Validate extension, detected media type, size, content signature and parser compatibility. Generate an opaque storage key; never trust client paths as storage keys.

## Derived data and lineage
Track document → page → chunk → query/citation/field/summary/export. Every derived artifact retains source identity needed for verification and deletion.

## Access
Every read/write checks authenticated ownership or an explicitly approved role. Storage access is mediated by server authorization or short-lived scoped URLs.

## Deletion
Prevent new work, cancel/finish jobs safely, delete original object, pages, sections, chunks, indexes/embeddings, queries, citations, fields, summaries and exports, then mark completion. Define retry behavior for partial failures.

## Retention
Team/mentor must approve retention periods, backup expiration, legal hold and deletion guarantees. Do not promise immediate backup erasure unless infrastructure supports it.

Use synthetic documents in development. Never copy production documents into fixtures or public issue attachments.
