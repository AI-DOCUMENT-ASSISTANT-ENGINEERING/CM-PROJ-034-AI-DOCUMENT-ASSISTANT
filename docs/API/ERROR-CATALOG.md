# Initial Error Catalog

| Code | Meaning | Retry | Handling |
|---|---|---:|---|
| AUTH_REQUIRED | Missing/invalid auth | No | Re-authenticate |
| ACCESS_DENIED | Caller does not own resource | No | Generic denial |
| RESOURCE_NOT_FOUND | Resource unavailable | No | Safe not-found state |
| INVALID_FILE | Unsupported/malformed upload | No | Explain constraints |
| FILE_TOO_LARGE | Upload exceeds limit | No | Show configured limit |
| DOCUMENT_NOT_READY | Processing incomplete | Yes | Show status |
| PARSE_FAILED | Parser failure | Maybe | Safe recovery |
| AI_PROVIDER_UNAVAILABLE | Provider unavailable | Yes | Bounded retry/backoff |
| INSUFFICIENT_EVIDENCE | Source does not support answer | No | State limitation |
| OUTPUT_VALIDATION_FAILED | Model output violates schema | Maybe | Retry safely, then fail |
| RATE_LIMITED | Request limit exceeded | Yes | Respect retry-after |
| STORAGE_UNAVAILABLE | Private storage unavailable | Yes | Preserve state and retry |
| INTERNAL_ERROR | Unexpected failure | Maybe | Correlation ID; no stack trace |

Finalize status codes, retry policy and user-facing messages with API implementation.
