# User Flows

## Upload and process
Dashboard → select file → preflight → server validation → private storage → document record → processing job → parse pages → identify sections → create chunks/index → ready or actionable failure.

## Inspect
Document list → document detail → viewer → page/section navigation → search/highlight → source passage.

## Ask
Authenticate → authorize document → validate question → retrieve scoped chunks → build bounded evidence context → model response → validate output/citations → persist query and citations → display answer with clickable evidence.

## Extract
Choose extraction schema → run against authorized document → validate each field and evidence → mark absent values unknown → review → export.

## Summarize
Choose document and summary intent → generate from bounded source context → validate → display with source context and AI-generated label.

## Export and delete
Export selected output with appropriate source metadata. Deletion must cover original file and derived text, chunks, indexes, summaries, queries, citations, fields and exports according to approved retention policy.

## Failure recovery
Show processing status, safe error, retryability and next action. Retries must not create duplicate records. Never expose stack traces or secrets.
