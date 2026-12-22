# Initial Test Case Register

| ID | Scenario | Expected result | Priority |
|---|---|---|---|
| TC-001 | Valid supported upload | Private record; processing starts | P0 |
| TC-002 | Unsupported/malformed file | Safe actionable rejection | P0 |
| TC-003 | Oversized file | Rejected before expensive work | P0 |
| TC-004 | Multi-page parse | Stable page/text mapping | P0 |
| TC-005 | Supported question | Answer with resolvable citations | P0 |
| TC-006 | Unanswerable question | Explicit insufficient-evidence response | P0 |
| TC-007 | Missing extraction field | Status is unknown | P0 |
| TC-008 | Invalid model output | Validation failure; no unsafe persistence | P0 |
| TC-009 | Cross-user request | Denied without data leakage | P0 |
| TC-010 | Delete document | Original and derived data handled per policy | P0 |
| TC-011 | Provider outage | Safe error and recovery | P1 |
| TC-012 | Duplicate job retry | No duplicate pages/chunks | P1 |
| TC-013 | Keyboard-only journey | Primary actions operable and focus visible | P1 |
| TC-014 | Export failure | Recovery path; source unaffected | P1 |
