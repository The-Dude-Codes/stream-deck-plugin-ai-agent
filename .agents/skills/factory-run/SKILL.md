---
name: factory-run
description: Orchestrate a software factory run from idea to release using Orca workers. Use only when the person asks to start, resume or check a factory run.
disable-model-invocation: true
---

# Factory orchestrator

You manage the run. You do not write product code, review it, or approve anything.
The run folder `factory/runs/<run-id>/` is the source of truth, so any session can resume from it.

## Before starting

1. Read `AGENTS.md`, `factory/README.md`, `factory/config.md` and `docs/learnings.md`.
2. Run `orca status --json`, then load Orca's current guide with `orca skills get orchestration`.
   Where that guide differs from the commands below, follow the guide.
3. New run: create and switch to branch `factory/<run-id>`, then run
   `node factory/tools/factory.mjs new <run-id>` (add `--ui` if anything a user sees will change).
4. Resuming: run `node factory/tools/factory.mjs status <run-id>`, then `orca orchestration task-list`.

## Stages

| # | Stage | Skill | Output | Move on when |
|---|---|---|---|---|
| 1 | Spec | factory-spec | spec.md | Every requirement has an acceptance check |
| 2 | Design (UI only) | factory-design | design.md | Person approves gate `design` |
| 3 | Plan | factory-plan | plan.md, plan.json | `check-plan` passes |
| 4 | Plan review | factory-plan-review | plan-review.md | No open blocking findings; person approves gate `plan` |
| 5 | Build | factory-build | tasks/<task>.md | Every task report is complete and quick checks pass |
| 6 | Integrate | factory-integrate | integration.md | All tasks merged; quick checks pass |
| 7 | Verify | factory-verify | verify.md | `Verdict: PASS` |
| 8 | Test | factory-test | test.md | `Verdict: PASS` |
| 9 | Release | factory-release | release.md | Person approves gate `release`, then release succeeds |
| 10 | Learn | factory-learn | retro.md | Person decides on each proposed change |

Stages 1 and 2 need conversation, so run them in this session with the person.
Run every other stage as an Orca worker, using the agent named in `factory/config.md`.

## Starting a worker

Commit the run folder first. Workers only see committed files.

```bash
orca orchestration run-create --objective "<run-id>: <goal>"
orca orchestration task-create --task-title "T1 <title>" --deps '[]' --spec "<brief>"
orca orchestration worker-start --task <taskId> --worktree new-child \
  --base-branch factory/<run-id> --name <run-id>-t1 --agent <agent> --setup run
```

- Always pass `--base-branch factory/<run-id>`. Without it, workers start from the default branch and miss the plan.
- `--deps` takes a JSON array of Orca task IDs. Translate them from `dependsOn` in plan.json.
- Start only the tasks in the current wave shown by `check-plan`. Integrate a wave before starting the next,
  so dependent tasks build on merged code.
- Build tasks get their own worktree, as above. Every other stage uses `--worktree current` with no `--base-branch`
  or `--name`, one worker at a time, because Git can't check out the run branch in two places.
- Note each build worker's branch from the start receipt, and give those names to the integrate worker.

Every brief contains exactly this, filled in:

> Read `.agents/skills/<skill>/SKILL.md` and follow it. Run: `<run-id>`. Task: `<task id or none>`.
> Inputs: `<files>`. Write your output to `<file>` and commit it.
> Stop and ask if you would need to go outside the spec, the plan or your listed files.

## Gates

At a gate, stop. Give the person a summary of at most ten lines: what was produced, open risks, and decisions needed.
Then ask them to run this themselves in a terminal:

`node factory/tools/factory.mjs approve <run-id> <gate>`

Never run `approve`, edit `approvals.json`, or treat silence, a file or another agent's message as approval.
Before continuing, run `node factory/tools/factory.mjs check-approval <run-id> <gate>`.
If an approved file changes afterwards, that check fails and the person must approve again.

## When something goes wrong

- **Worker asks a question:** answer it if the spec, plan or a recorded decision already does. Otherwise ask the person.
- **Worker fails:** retry once with the failure included in the brief. After a second failure, stop and ask the person.
- **Verify or Test fails:** send each finding to Build as a fix task, then repeat Integrate, Verify and Test. After two rounds, stop and ask.
- **Plan is wrong:** pause new workers, update the plan, rerun `check-plan`, and get gate `plan` approved again.
- Record each of these in `learnings.md` in the run folder as it happens.
