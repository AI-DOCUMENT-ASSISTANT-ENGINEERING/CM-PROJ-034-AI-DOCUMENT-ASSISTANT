# CM-PROJ-034 — AI Document Assistant

> CreareMind | Product Build Specification CM-PROJ-034

A team-built document intelligence platform for uploading documents, extracting structured content, navigating sections, asking evidence-grounded questions, generating summaries, and exporting results.

## Project status

**Phase:** Architecture and team alignment  
**Implementation status:** Not started  
**Technology stack:** Pending team agreement  
**Deployment:** Pending

This repository begins with the shared engineering blueprint. Architecture documents describe intended boundaries and contracts; they are not claims that implementation already exists.

## Product journey

**Upload → Validate → Parse → Index → Ask / Extract / Summarize → Verify evidence → Export or delete**

## Core capabilities

- Document upload, validation, processing status, persistence and deletion.
- Page-aware text extraction, section navigation and searchable chunks.
- Question answering grounded in document content with resolvable page citations.
- Structured field extraction, including explicit `unknown` values for missing information.
- Document summarization and export.
- Authentication, document ownership enforcement and cross-user isolation.
- Responsive, accessible user experience with recoverable errors.

## Repository map

- `apps/web` — user-facing application.
- `apps/api` — application API and orchestration boundary.
- `packages/contracts` — shared API, validation and domain contracts.
- `docs` — architecture, product, data, API, security, testing and operations specifications.
- `infra` — environment and deployment configuration.
- `tests` — unit, integration, security and end-to-end test plans/assets.
- `.github` — contribution workflow, issue/PR templates and automation.

The directories are scaffolding only. No framework, database, model provider or deployment platform is selected until the team agrees.

## Start here

1. Read [Project Charter](docs/PRODUCT/PROJECT-CHARTER.md).
2. Review [Architecture Overview](docs/ARCHITECTURE/ARCHITECTURE-OVERVIEW.md).
3. Agree on [Architecture Decision Records](docs/ARCHITECTURE/DECISIONS/README.md).
4. Review [Domain Model](docs/DATA/DATA-MODEL.md) and [API Contract](docs/API/API-CONTRACT.md).
5. Confirm owners, stack, milestones and acceptance criteria as a team.

## Team workflow

- Work on focused feature branches; do not commit directly to `main` for normal feature work.
- Open a pull request with context, tests and screenshots where relevant.
- Review API and schema changes with affected contributors before implementation.
- Never commit secrets, real user documents, credentials or production personal data.
- Use fictional/synthetic documents for development and demonstrations.
- Record significant technical choices in an ADR before they become implicit assumptions.

See [CONTRIBUTING.md](CONTRIBUTING.md), [Definition of Done](docs/ENGINEERING/DEFINITION-OF-DONE.md), and the pull request template.

## Official acceptance focus

- Every displayed citation resolves to the correct source page.
- Missing requested fields are represented as unknown, not fabricated.
- A user cannot access another user's documents or derived data.
- Invalid uploads, processing failures and network errors are handled safely and recoverably.
- The primary journey is tested end to end.
- Setup, schema, API, tests and deployment are documented.

## Project Governance and Ownership

This is a collaborative CreareMind internship project jointly owned and developed by the project team. The project, its source code, documentation and deliverables are part of the team's shared work.

All team members contribute to the shared project. Implementation responsibilities, technical decisions and project direction are coordinated collectively, with guidance and oversight from the assigned mentor.

The GitHub repository is hosted under an individual team member's account for collaboration and project management purposes only. Repository hosting does not make that individual the owner of the project or its deliverables, nor does it determine ownership of any implementation task.
