---
name: factory-plan
description: Break an approved spec into phases, tasks, dependencies and safe parallel work streams. Use for the plan stage.
---

# Plan

Inputs: `spec.md`, `design.md` if there is one, and the code.
Outputs: `plan.md` for people and `plan.json` for tools, using the templates.

1. Explore the code each requirement touches. Name real files, not guesses.
2. Put shared pieces first: API contracts, database changes, common types and shared components.
3. Split the rest into tasks that one agent can finish and test in one session. Prefer a thin working slice over a layer.
4. For every task, set the requirements it covers, the files it may change, what it depends on, size, risk and how to tell it is done.
5. Two tasks may run in parallel only if neither needs the other's output and they share no files.
   If they collide, order them or combine them.
6. Explain in `plan.md` why the work is split and ordered this way, and what you rejected.
7. Run `node factory/tools/factory.mjs check-plan <run-id>` and fix every error.

In `files`, use exact paths, or a folder ending in `/`. Include tests. Keep folders narrow, because a broad
folder hides drift later. Every requirement needs at least one task. If a task covers no requirement, say why in `plan.md`.
