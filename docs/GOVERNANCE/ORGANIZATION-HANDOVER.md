# Repository and GitHub Organization Handover

## Current arrangement

The repository Josephy1714/CM-PROJ-034-AI-DOCUMENT-ASSISTANT is currently hosted under an individual GitHub account for the duration of active project development.

## Agreed future plan

After the AI Document Assistant has been completed, tested, reviewed and prepared for handover, the team intends to create a dedicated GitHub Organization and transfer the repository to it.

**Do not transfer the repository during active development.** The current repository remains the team's working source of truth until the project is complete and the transfer is agreed.

## Handover checklist

Before transfer:
- [ ] Confirm the project is complete and the mentor/team has reviewed the final deliverables.
- [ ] Agree on the GitHub Organization name and who will administer it.
- [ ] Agree on team membership, access roles and long-term maintainers.
- [ ] Ensure the default branch is stable and all intended work is merged.
- [ ] Review repository description, README, documentation, releases and issue/PR status.
- [ ] Remove any accidentally committed secrets or sensitive data and rotate affected credentials.
- [ ] Record required environment variable names and deployment ownership without copying secret values into Git.
- [ ] Confirm deployment, domain, storage, database and third-party integrations are not dependent on an individual's personal credentials where avoidable.
- [ ] Plan the repository transfer and communicate the change to all contributors.

After transfer:
- [ ] Verify the repository is under the intended organization.
- [ ] Verify team access, permissions, branch protection/rulesets and required reviews.
- [ ] Verify GitHub Actions, secrets, variables, webhooks, integrations and deployment connections.
- [ ] Verify repository links, badges, documentation URLs and any external references.
- [ ] Confirm the application still builds, tests and deploys successfully.
- [ ] Record the new canonical repository URL and handover date in the README.

## Governance notes

The organization name, administrators and final access policy are intentionally not specified yet. They must be agreed by the team before the transfer. This document records the planned sequence; it does not initiate or authorize a transfer.
