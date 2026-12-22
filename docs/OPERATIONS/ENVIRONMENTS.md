# Environments and Configuration

## Policy
Keep configuration explicit and validated at startup. Maintain a safe example file. Never commit secrets. Use separate credentials and storage namespaces per environment. Fail safely when required configuration is missing.

## Environments
| Environment | Purpose | Data |
|---|---|---|
| Local | Individual development | Synthetic fixtures |
| Preview/staging | Team integration and acceptance | Synthetic fixtures |
| Production | Approved users | Real data under approved policy |

## Configuration categories
Application URLs, auth issuer/audience, database, private storage, AI provider/model credentials, logging, rate/file limits and allowed origins. Exact names depend on selected stack.
