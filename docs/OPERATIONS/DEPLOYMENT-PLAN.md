# Deployment Plan

## Pending decisions
Hosting, domain, database, object storage, secrets manager, CI/CD, logging and backups require team/mentor approval.

## Environments
- Local development — synthetic fixtures.
- Shared preview/staging — integration and acceptance.
- Production — approved users and production credentials.

## Release checklist
- [ ] Stack/hosting ADRs accepted.
- [ ] Environment variables documented; secrets configured outside source.
- [ ] Migrations reviewed and applied.
- [ ] Private storage/access policies verified.
- [ ] Authentication and ownership checks tested.
- [ ] Upload/parser limits and AI quotas configured.
- [ ] Health checks and safe errors verified.
- [ ] Automated tests/security checks pass.
- [ ] Synthetic test account and walkthrough prepared.
- [ ] Rollback and backup/restore documented.
- [ ] Production smoke test completed.

Track processing failures, latency, provider availability and cost without logging document contents or secrets. Define operational ownership before launch.
