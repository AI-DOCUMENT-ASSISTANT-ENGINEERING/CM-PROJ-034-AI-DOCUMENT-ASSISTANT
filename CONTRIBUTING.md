# Contributing

## Before implementation
Read the project charter, architecture overview, logical data model and API contract. Confirm the agreed stack, ownership and dependencies with the team. Raise shared schema/API changes with affected contributors before implementation.

## Branches and pull requests
- Use focused branches: `feat/<area>-<name>`, `fix/<area>-<name>`, `docs/<topic>`, `test/<topic>`.
- Keep commits small and descriptive; do not push directly to `main` for normal feature work.
- PRs must explain purpose, approach, affected areas, tests, screenshots for UI changes, configuration/migration impacts and risks.
- Request review from affected teammates and resolve discussions before merging.

## Engineering rules
Validate external input; enforce authorization server-side; keep secrets server-side; never log document contents or credentials; use synthetic fixtures; handle loading, empty, success, failure and retry states; update contracts/docs when behavior changes.

See [Definition of Done](docs/ENGINEERING/DEFINITION-OF-DONE.md).