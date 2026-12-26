# Project Charter — CM-PROJ-034

## Purpose
Build a responsive AI Document Assistant for office users and document reviewers to inspect uploaded documents, ask questions with traceable evidence, extract structured fields, summarize content and export results.

## Primary journey
Authenticate → upload → validate → private storage → parse pages/sections → index chunks → ask/extract/summarize → verify citations → export or delete.

## In scope
- Upload, validation, parsing, persistent records and processing status.
- Page/section navigation and document search.
- Evidence-grounded Q&A with resolvable page citations.
- Structured extraction; absent values must be marked unknown.
- Summarization, export and deletion.
- Authentication, ownership enforcement and cross-user isolation.
- Responsive, accessible UI and recoverable error states.

## Standard technology stack
- **Frontend:** Next.js.
- **Backend:** Node.js + Express.js.
- **Database:** MongoDB.

This is the agreed standard stack for the project. Specific versions, package manager, hosting, authentication provider, file storage, model provider, parser/OCR tooling and background-job approach remain subject to explicit technical decisions and documentation.

## Stretch
Document comparison, confidence flags and batch extraction. Mandatory acceptance work takes priority.

## Product principles
Evidence before confidence; no fabrication; privacy by default; visible processing status; clear recovery paths.

## Acceptance outcomes
Citations resolve to correct source pages/passages; missing fields are unknown; cross-user access is denied; invalid input/network/processing failures are recoverable; primary journey passes end-to-end tests; deployed app, source, setup, schema/API docs, test results and walkthrough are delivered.

## Remaining decisions
Record decisions for framework/runtime versions, package manager, API conventions, MongoDB hosting/indexing, authentication, private file storage, queue/worker, parser/OCR and supported formats, retrieval/index strategy, AI provider/model, hosting, CI/CD, observability, file limits and retention policy in Architecture Decision Records.
