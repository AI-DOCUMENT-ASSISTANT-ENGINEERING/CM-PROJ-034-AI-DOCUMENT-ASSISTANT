# Component Boundaries

| Component | Responsibility | Contract |
|---|---|---|
| Web client | Screens, interactions, accessible states | Calls versioned API; no privileged secrets |
| API | Auth, authorization, validation, orchestration | Stable schemas and domain errors |
| Document domain | Metadata, lifecycle, ownership, deletion | IDs and lifecycle events |
| Processing | Parse, page mapping, sections/chunks | Idempotent jobs and status updates |
| Retrieval | Relevant authorized chunks | Chunk IDs, page IDs, source spans |
| AI orchestration | Q&A, extraction, summary | Validated output with evidence references |
| Persistence | Durable records and constraints | Migrations and ownership model |
| Storage | Private originals/exports | Opaque keys and mediated access |

No component should mutate another component's internal state outside an agreed interface. Shared contract changes require review by affected contributors.
