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

## Stretch
Document comparison, confidence flags and batch extraction. Mandatory acceptance work takes priority.

## Product principles
Evidence before confidence; no fabrication; privacy by default; visible processing status; clear recovery paths.

## Acceptance outcomes
Citations resolve to correct source pages/passages; missing fields are unknown; cross-user access is denied; invalid input/network/processing failures are recoverable; primary journey passes end-to-end tests; deployed app, source, setup, schema/API docs, test results and walkthrough are delivered.

## Pending decisions
Stack, hosting, database, authentication, model provider, file limits, supported formats and retention policy require team/mentor agreement. Record decisions in ADRs.
