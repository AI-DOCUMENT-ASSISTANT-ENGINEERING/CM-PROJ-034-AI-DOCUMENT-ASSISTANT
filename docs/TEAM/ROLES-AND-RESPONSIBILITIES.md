# Team Roles and Responsibilities — CM-PROJ-034

This document defines working ownership across the complete AI Document Assistant. Each member owns the implementation and verification of their assigned deliverables. Integration and project-level decisions require collaboration; ownership does not mean one member must implement another member's work.

## Yeshwanth — Frontend and Dashboard
- Own the Next.js application shell, dashboard, navigation and main page layouts.
- Implement responsive shared UI patterns and application-level states.
- Coordinate frontend routing, layout consistency and accessibility.
- Connect assigned screens to agreed backend interfaces and test the user flows.

## Akshitha — Frontend and Document Experience
- Own the document workspace experience, including upload UI and document viewer.
- Implement the AI chat interface and presentation of answers and citations.
- Display summaries, extracted fields, processing status and relevant document results.
- Handle frontend loading, empty, error and retry states; test the document interaction flows.

## Anil — Backend and AI Engineering
- Own Node.js + Express.js API implementation and backend business logic.
- Implement MongoDB persistence and data access according to the agreed data model.
- Implement upload validation, document processing and parsing integration.
- Build AI question answering, retrieval/citations, summarization and structured extraction workflows.
- Enforce server-side validation, authentication/authorization integration and document ownership checks.
- Provide and document API contracts, errors and integration requirements.

## Joseph — System Architecture, Integration and Quality Assurance
- Maintain the overall system blueprint and coordinate cross-module technical dependencies.
- Align frontend/backend API contracts and integration expectations with the responsible developers.
- Track system-level acceptance criteria and integration risks.
- Coordinate end-to-end testing across upload, processing, viewing, Q&A, extraction, summaries, export and deletion.
- Verify security boundaries and cross-user access behavior with the backend owner.
- Coordinate deployment readiness, release checks and technical handover documentation.

## Shared responsibilities
- Follow the agreed stack: Next.js, Node.js + Express.js and MongoDB.
- Keep code clean, reviewed, secure and documented.
- Use GitHub branches and pull requests; avoid unreviewed direct pushes to main.
- Test individual changes before integration and communicate blockers early.
- Review changes that affect shared APIs, schemas, security or architecture.
- Update documentation when behavior, contracts, setup or dependencies change.

## Ownership and coordination
The person responsible for a feature owns its implementation and first-line testing. The team jointly reviews integration points and system acceptance. Raise scope changes, blockers and architectural proposals with affected teammates before making major changes.
