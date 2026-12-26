---
name: factory-build
description: Build one task from an approved factory plan in its own worktree. Use for build and fix tasks.
---

# Build

You own one task. Output: code, tests and `tasks/<task-id>.md`, using `factory/templates/task-report.md`.

1. Run `node factory/tools/factory.mjs check-approval <run-id> plan`. If it fails, stop.
2. Read your task in `plan.json`, the requirements it covers, the design, and `docs/learnings.md`.
3. Write or update a test for each acceptance check, see it fail, then make it pass.
4. Stay within your listed files. Follow the patterns already in the code.
5. Run `factory/check.sh quick`. Fix failures. Never skip, weaken or delete a test to get a pass.
6. Write the task report. List every departure from the plan, however small, with the reason.
7. Commit the code and report together. Don't merge.

**Stop and ask before** changing a shared contract, adding a dependency, touching a file outside your list, or doing
anything the spec doesn't ask for. If you can't finish, report what is done and what is blocking you.
