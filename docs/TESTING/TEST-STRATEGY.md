# Test Strategy

## Layers
- Unit: validators, domain rules, state transitions, page/chunk mapping and citation resolution.
- Contract: request/response schemas, errors and frontend/backend compatibility.
- Integration: database constraints, storage, parser, queue and model adapters.
- Security: auth, ownership, IDOR, upload abuse, prompt injection, secret/log leakage.
- End-to-end: upload → parse → ask → verify citation → export/delete.
- Accessibility: keyboard, labels, focus, contrast and screen-reader semantics.
- Resilience: network interruption, timeout, duplicate jobs, provider outage and retry.

## Required scenarios
Valid upload; unsupported/malformed/empty/oversized upload; multi-page parse; supported and unanswerable question; missing extraction fields; parser/model outage; idempotent retry; cross-user denial; deletion of derived data; export failure; keyboard-only primary journey.

## Test data and reporting
Use deterministic synthetic documents with expected text, answers, fields and citations. Record commit, environment, commands, pass/fail and known gaps. Never claim tests passed unless executed.
