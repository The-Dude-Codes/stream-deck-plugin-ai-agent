---
name: factory-release
description: Prepare and carry out the release of an approved factory run through the normal CI/CD pipeline.
disable-model-invocation: true
---

# Release

Output: `release.md`, using `factory/templates/release.md`.

**Prepare:** write the release notes, risks, deployment steps, rollback steps, and the signals to watch.
Open the pull request against the default branch, commit `release.md`, then stop for gate `release`.

**Release, only after approval:**

1. Run `node factory/tools/factory.mjs check-approval <run-id> release`. If it fails, stop.
2. Confirm CI is green on the approved commit.
3. Follow the project's normal merge and deployment process. Never bypass required reviews or branch protection.
4. Watch the listed signals. If one crosses its rollback limit, tell the person at once and follow the rollback steps they approved.
5. Record what was released, when and the outcome.

Never use production credentials directly. The pipeline holds them.
