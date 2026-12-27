# CM-PROJ-034 — AI Document Assistant

This is the GitHub repository I set up for the CreareMind AI Document Assistant project. The goal is to build a web application that helps users upload documents, read and navigate their contents, ask questions about them, extract information, generate summaries and export results.

## Current status

We are setting up the architecture and aligning the implementation before the main application work is brought together.

- **Frontend:** Next.js
- **Backend:** Node.js and Express.js
- **Database:** MongoDB

The stack above is the agreed starting point. Supporting choices such as authentication, file storage, document parsing, background jobs, AI provider and hosting still need to be confirmed and documented before we depend on them.

The architecture documents describe how the system is intended to work. They should not be read as proof that those features have already been built or tested.

## What we are building

The main user journey is:

**Sign in → Upload a document → Process it → Read and search it → Ask questions or extract information → Review results → Export or delete**

The application should support:

- Uploading documents with file validation and clear processing status.
- Extracting text while keeping page references.
- Navigating document pages and sections.
- Asking questions and receiving answers supported by document evidence.
- Showing citations that lead back to the relevant page or passage.
- Extracting structured information and marking missing information as unknown.
- Generating summaries and exporting results.
- Keeping each user's documents and results private.

## How the system is organised

| Part | Main responsibility |
|---|---|
| `apps/web` | Next.js frontend and document workspace |
| `apps/api` | Express API and backend application logic |
| `packages/contracts` | Shared request, response and validation contracts |
| `docs` | Architecture, API, data model, security, testing and project notes |
| `infra` | Environment and deployment configuration |
| `tests` | Test plans and test assets |
| `.github` | Contribution templates and repository workflows |

Some directories are currently placeholders for the implementation. Their presence does not mean the corresponding application code is finished.

## Team responsibilities

- **Yeshwanth — Frontend and Dashboard:** dashboard, application layout, navigation and shared UI.
- **Akshitha — Frontend and Document Experience:** upload screens, document viewer, AI chat interface and presentation of results.
- **Anil — Backend and AI Engineering:** Express API, MongoDB integration, document processing, retrieval, AI workflows and citations.
- **Joseph — System Architecture, Integration and Quality:** architecture, technical alignment between modules, integration planning, system-level testing and deployment checks.

Each person is responsible for implementing and checking their assigned work. We will coordinate where components depend on one another, especially around API contracts, data structures and integration.

## Where to start

1. [Project Charter](docs/PRODUCT/PROJECT-CHARTER.md)
2. [Architecture Overview](docs/ARCHITECTURE/ARCHITECTURE-OVERVIEW.md)
3. [System Design and Runtime Flows](docs/ARCHITECTURE/SYSTEM-DESIGN.md)
4. [Implementation Blueprint](docs/ARCHITECTURE/IMPLEMENTATION-BLUEPRINT.md)
5. [Technology Stack](docs/ENGINEERING/TECH-STACK.md)
6. [API Contract](docs/API/API-CONTRACT.md)
7. [Logical Data Model](docs/DATA/DATA-MODEL.md)
8. [Security Baseline](docs/SECURITY/SECURITY-BASELINE.md)
9. [Integration and Quality Test Plan](docs/TESTING/INTEGRATION-TEST-PLAN.md)
10. [Deployment Readiness](docs/OPERATIONS/DEPLOYMENT-READINESS.md)
11. [Team Responsibilities](docs/TEAM/ROLES-AND-RESPONSIBILITIES.md)

## Working on the repository

- Create a separate branch for your work and open a pull request instead of pushing normal feature work directly to `main`.
- Keep commits focused and use clear commit messages.
- Check with the affected contributors before changing shared API contracts or data structures.
- Add or update tests when changing application behaviour.
- Update the relevant documentation when an implementation decision changes.
- Do not commit passwords, API keys, private documents or other sensitive information.
- Use sample or synthetic documents during development and demos.

See [Contributing](CONTRIBUTING.md) and the [Definition of Done](docs/ENGINEERING/DEFINITION-OF-DONE.md).

## What we need to verify before release

The system will not be considered ready just because the screens or individual modules work. We need to verify that:

- Uploaded documents are processed and their page references remain correct.
- Answers and extracted values are supported by the source document.
- Missing information is shown as unknown instead of being made up.
- Users cannot access another user's documents or results.
- Upload, processing and network failures are handled safely.
- The main document workflow works end to end.
- Setup, API behaviour, tests and deployment steps are documented.

## Repository ownership and handover

I am keeping the repository under my GitHub account while active development is underway. After the project is completed and reviewed, the plan is to create a dedicated GitHub Organization and transfer the repository there. We will agree on the organization, members and access permissions before carrying out that transfer.
