# Technology Stack — CM-PROJ-034

## Agreed stack

| Layer | Technology | Scope |
|---|---|---|
| Frontend | Next.js | Responsive web application, routes, UI and client interactions |
| Backend | Node.js + Express.js | HTTP API, server-side business logic, validation, authorization and orchestration |
| Database | MongoDB | Application data, document metadata, processing state and derived records |

This stack is the project standard. Alternative technologies require team discussion and approval before adoption.

## Responsibilities by layer

### Next.js frontend
- Build the dashboard, navigation and document workspace.
- Provide upload, document viewing, AI chat, summary and extraction interfaces.
- Handle loading, empty, success, error and retry states.
- Call backend APIs through documented contracts.
- Never treat hidden UI elements as authorization controls or expose server secrets.

### Node.js + Express.js backend
- Expose and maintain the application's API.
- Validate request data and uploaded files.
- Enforce authentication, authorization and document ownership on the server.
- Coordinate document processing, retrieval and AI workflows.
- Return consistent, safe errors and avoid leaking sensitive document content in logs.

### MongoDB database
- Persist application records and document metadata.
- Store processing states and structured outputs according to the approved data model.
- Apply appropriate indexes and ownership-aware query patterns.
- Use documented schema changes and safe environment configuration.

## Supporting technologies not yet selected

The stack does not automatically decide:
- Node.js, Next.js, Express or MongoDB versions.
- Package manager, monorepo tooling or lint/format configuration.
- Authentication provider and session strategy.
- Private storage for original files and exports.
- Document parsing/OCR libraries and supported file formats.
- Background jobs/queue and worker deployment.
- AI model/provider, embeddings or vector retrieval implementation.
- Hosting, CI/CD, monitoring and logging providers.

Each supporting choice must be discussed, recorded in an ADR and reflected in setup documentation before it is treated as final.

## Security baseline

- Keep credentials in environment variables or approved secret storage; never commit .env files or keys.
- Enforce authorization in the Express API for every document and derived-data operation.
- Validate file type, size and content; treat uploaded files and extracted text as untrusted.
- Keep original files private and use scoped access.
- Avoid logging raw documents, prompts containing sensitive content, tokens or credentials.
- Use synthetic documents for development and demonstrations.

## Implementation and documentation rule

When a dependency or tool is selected, document its purpose, approved version, installation/configuration, required environment variables (names only, never values), local run/test commands and deployment implications. Keep this document, the architecture overview and the relevant ADRs synchronized.
