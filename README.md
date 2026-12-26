# CM-PROJ-034 — AI Document Assistant

> CreareMind | Product Build Specification CM-PROJ-034

A team-built document intelligence platform for uploading documents, extracting structured content, navigating sections, asking evidence-grounded questions, generating summaries, and exporting results.

## Project status

**Phase:** Architecture, team alignment and implementation planning  
**Implementation status:** Blueprint and repository documentation established; application implementation is tracked separately  
**Technology stack:** Next.js, Node.js + Express.js, MongoDB  
**Repository:** Currently hosted under the GitHub account Josephy1714  
**Future repository home:** A project GitHub Organization, to be created and used for transfer after the project is completed and reviewed

This repository contains the shared engineering blueprint. Architecture documents describe intended behavior and boundaries; they are not claims that features have already been implemented or tested.

## Product journey

**Authenticate → Upload → Validate → Parse → Index → Ask / Extract / Summarize → Verify evidence → Export or delete**

## Core capabilities

- Secure document upload, validation, processing status, persistence and deletion.
- Page-aware text extraction, section navigation and searchable content.
- Question answering grounded in document content with resolvable page citations.
- Structured field extraction, including explicit unknown values for missing information.
- Document summarization and export.
- Authentication, document ownership enforcement and cross-user isolation.
- Responsive, accessible user experience with recoverable errors.

## Standard technology stack

| Layer | Standard technology | Responsibility |
|---|---|---|
| Frontend | **Next.js** | User interface, navigation, document workspace and client-side interactions |
| Backend | **Node.js + Express.js** | API endpoints, business logic, authentication/authorization enforcement and orchestration |
| Database | **MongoDB** | Application records, document metadata, processing states, extracted data and related records |

The stack above is the standard for this project. Specific versions, package manager, MongoDB hosting, authentication provider, file storage, AI/model provider, parsing/OCR tools, background-job approach and deployment platform must be agreed and documented before implementation. Do not assume that uploaded files should be stored directly in MongoDB; the private file-storage approach is a separate architecture decision.

See [Technology Stack](docs/ENGINEERING/TECH-STACK.md) and [ADR-0001](docs/ARCHITECTURE/DECISIONS/ADR-0001-TECHNOLOGY-STACK.md).

## Repository map

- apps/web — Next.js user-facing application.
- apps/api — Node.js + Express.js API and application orchestration.
- packages/contracts — shared API, validation and domain contracts.
- docs — product, architecture, technology, API, data, team, security, testing and operations documentation.
- infra — environment and deployment configuration.
- tests — unit, integration, security and end-to-end test plans/assets.
- .github — contribution workflow, issue/PR templates and automation.

These paths describe the intended repository structure. A documented directory is not proof that its application code or configuration has already been implemented.

## Team responsibilities

- **Yeshwanth — Frontend & Dashboard:** application shell, dashboard, navigation, responsive layout and shared UI.
- **Akshitha — Frontend & Document Experience:** upload experience, document viewer, AI chat UI and presentation of summaries/extracted results.
- **Anil — Backend & AI Engineering:** Express APIs, MongoDB integration, document processing, AI workflows, retrieval and citations.
- **Joseph — System Architecture, Integration & Quality:** system-level design coordination, API/interface alignment, cross-module integration, end-to-end quality checks and deployment verification.

Each member owns the implementation and testing of their assigned deliverables. Integration is a shared effort; this allocation does not make one member responsible for implementing another member's work. See [Team Responsibilities](docs/TEAM/ROLES-AND-RESPONSIBILITIES.md).

## Start here

1. Read [Project Charter](docs/PRODUCT/PROJECT-CHARTER.md).
2. Review [Architecture Overview](docs/ARCHITECTURE/ARCHITECTURE-OVERVIEW.md).
3. Review the [Technology Stack](docs/ENGINEERING/TECH-STACK.md) and [Architecture Decision Records](docs/ARCHITECTURE/DECISIONS/README.md).
4. Review the [Domain Model](docs/DATA/DATA-MODEL.md) and [API Contract](docs/API/API-CONTRACT.md).
5. Confirm owners, dependencies, milestones and acceptance criteria as a team.

## Team workflow

- Work on focused feature branches; do not commit directly to main for normal feature work.
- Open a pull request with context, tests and screenshots where relevant.
- Review API and schema changes with affected contributors before implementation.
- Never commit secrets, real user documents, credentials or production personal data.
- Use fictional/synthetic documents for development and demonstrations.
- Record significant technical choices in an ADR before they become implicit assumptions.
- Update relevant documentation whenever implementation, API behavior, schemas or setup instructions change.

See [Contributing](CONTRIBUTING.md) and [Definition of Done](docs/ENGINEERING/DEFINITION-OF-DONE.md).

## Official acceptance focus

- Every displayed citation resolves to the correct source page or passage.
- Missing requested fields are represented as unknown, not fabricated.
- A user cannot access another user's documents or derived data.
- Invalid uploads, processing failures and network errors are handled safely and recoverably.
- The primary journey is tested end to end.
- Setup, schema, API, tests and deployment are documented.
- Final handover materials and repository transfer readiness are reviewed by the team.

## Project governance and future organization

This is a collaborative CreareMind internship project. The team coordinates implementation responsibilities and technical decisions, with mentor guidance where required.

The repository is currently hosted under an individual GitHub account for the duration of active development. **The plan is to create a dedicated GitHub Organization and transfer the completed repository there after the project has been completed and reviewed.** We are not moving it to an organization during active development.

The transfer is a planned handover task, not a current repository change. The team should agree on the organization name, membership, access roles and long-term maintainers before transfer. See [Repository and Organization Handover](docs/GOVERNANCE/ORGANIZATION-HANDOVER.md).
