# Development Workflow

## Team alignment
Agree on stack, package boundaries, schema, API contracts, environments, task owners and review expectations before parallel implementation.

## Issue lifecycle
Proposed → Ready → In Progress → In Review → Done. Blocked work states dependency and owner. Keep issues reviewable.

## Branch and PR
Branch from current main, commit coherent changes, open PR with tests/evidence, request review from affected contributors, resolve discussion and merge after checks.

## Integration discipline
API/schema changes require communication with consumers. Avoid duplicate shared types/validation. Prefer testable vertical slices. Do not merge placeholder behavior as production functionality. Keep main buildable once implementation begins.

## Decisions
Record action items, owners and due dates in agreed team channel/repository. ADRs capture durable technical choices; issues capture work.
