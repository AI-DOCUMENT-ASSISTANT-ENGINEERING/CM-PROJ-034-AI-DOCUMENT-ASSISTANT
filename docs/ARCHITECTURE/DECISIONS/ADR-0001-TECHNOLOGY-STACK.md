# ADR-0001: Standard Technology Stack

- **Status:** Accepted
- **Date:** 2026-12-26
- **Project:** CM-PROJ-034 — AI Document Assistant

## Context

The team needs a consistent web development stack so frontend, backend and database work can be developed and integrated against shared expectations.

## Decision

Use the following standard stack for this project:

- **Frontend:** Next.js
- **Backend:** Node.js + Express.js
- **Database:** MongoDB

## Consequences

- Frontend work is implemented in Next.js and communicates with the backend through documented interfaces.
- Server-side business logic and API endpoints are implemented with Node.js and Express.js.
- MongoDB is used for application persistence according to the agreed data model.
- Authentication provider, framework/runtime versions, package manager, file storage, parser/OCR, AI provider, background processing, hosting and CI/CD remain separate decisions and must be recorded before implementation.
- Any proposed exception to this standard must be discussed and approved by the team before adoption.

## Follow-up

Keep the README, technology guide, project charter and architecture overview aligned with this decision.
