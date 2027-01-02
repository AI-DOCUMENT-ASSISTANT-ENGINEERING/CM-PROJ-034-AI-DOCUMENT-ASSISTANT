# Deployment and Operational Readiness

**Project:** CM-PROJ-034 — AI Document Assistant  
**Status:** Readiness requirements; no production deployment is claimed

This document defines what must be in place before deployment. Hosting and infrastructure providers remain open until the team evaluates cost, runtime support, background workers, storage and operational access.

## Deployment components

Expected deployable units:

- **Web:** Next.js application.
- **API:** Node.js + Express.js service.
- **Worker:** separately executable Node.js processing process.
- **Database:** MongoDB deployment.
- **Private storage:** original documents and generated exports.
- **Queue:** durable job delivery between API and worker, if required by the selected design.

The web app, API and worker may be hosted together or separately only if the platform supports their runtime and operational needs. A serverless request function must not be assumed to be suitable for a long-running worker.

## Environment separation

Maintain separate development, test/staging and production environments. Each environment must have its own database, storage location, queue and credentials. Never point test jobs at production data.

| Configuration category | Purpose | Secret? |
|---|---|---|
| Application origin | Public web URL and trusted CORS origin | No |
| API origin | Web-to-API base URL | No |
| MongoDB connection | Database connection | Yes |
| Authentication | Issuer/client/server credentials | Usually |
| File storage | Endpoint, bucket/container and credentials | Yes |
| Queue | Connection or broker credentials | Yes |
| AI provider | Server-side key and model configuration | Yes |
| Logging | Level and telemetry configuration | May be sensitive |

Keep an environment example with variable names and placeholders only. Store real values in the selected platform's secret manager.

## CI checks

Configure checks appropriate to the code that exists:

1. Install dependencies using the committed lockfile.
2. Run formatting/lint checks.
3. Run static type checks where configured.
4. Run unit tests.
5. Run API/integration tests against isolated services or test doubles.
6. Build the Next.js application and backend/worker packages.
7. Run dependency and secret scanning where available.

A green workflow is evidence only for the checks it actually executes. Do not describe unconfigured checks as passing.

## Release process

1. Confirm the release candidate branch and commit SHA.
2. Review merged pull requests and unresolved defects.
3. Confirm required environment variables and provider access.
4. Apply database migrations or index changes using a reviewed, repeatable process.
5. Deploy API and worker in a compatible version sequence.
6. Deploy the web application against the matching API contract.
7. Run smoke tests for sign-in, upload, processing, document view, Q&A, citations, export and deletion.
8. Check logs and operational health without exposing private content.
9. Record release version, commit, environment, deployment result and rollback reference.

## Rollback and recovery

- Keep the previous known-good application version available.
- Document how to roll back web, API and worker deployments.
- Database changes should be backward-compatible during rolling deployment where possible.
- Destructive migrations require a backup and explicit recovery plan.
- Failed jobs must be visible and safely retryable.
- Define backup, restore and retention policies before production data is accepted.

## Operational monitoring

At minimum, monitor API availability, error rate and latency; upload acceptance and failure rate; queue depth and oldest job age; retry count and worker failures; processing duration; AI provider errors, timeouts and rate limits; and storage/database availability and capacity.

Logs should use request/job IDs and sanitized error codes. Never log raw documents, full prompts, credentials or access tokens.

## Release checklist

- [ ] Hosting supports the web, API and worker runtime requirements.
- [ ] Production secrets are configured in secret storage.
- [ ] Database and private storage use least-privilege access.
- [ ] CORS, HTTPS, authentication and rate limits are configured.
- [ ] Database indexes/migrations are reviewed and repeatable.
- [ ] CI checks are configured and passing on the release commit.
- [ ] Integration, security and end-to-end tests have recorded results.
- [ ] Backups, restore and rollback procedures are documented.
- [ ] Smoke tests pass in the deployed environment.
- [ ] Monitoring and incident ownership are defined.

No box should be checked until there is evidence for it. Production readiness is a release decision, not a documentation-only milestone.
