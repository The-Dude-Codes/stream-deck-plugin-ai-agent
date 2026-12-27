# Software factory

A repeatable path from idea to release. Agents do the work, documents carry the state, and people own the gates.

```text
Spec -> Design* -> Plan -> Plan review -> Build (parallel) -> Integrate -> Verify -> Test -> Release -> Learn
             [gate: design*]        [gate: plan]                                 [gate: release]
                                                                     * only when there is UI
```

## Where things live

| Path | What it holds |
|---|---|
| `.agents/skills/factory-*` | One skill per stage, plus the `factory-run` orchestrator |
| `.claude/skills/` | Links to the same skills, because Claude Code looks here |
| `factory/config.md` | Which agent does each stage, and the limits |
| `factory/check.sh` | The quick and full checks for this repo |
| `factory/runs/<run-id>/` | Everything about one run |
| `docs/decisions/` | Decisions that outlast a run |
| `docs/learnings.md` | Things worth remembering that aren't rules yet |

## Commands

```bash
node factory/tools/factory.mjs new <run-id> [--ui]           # create the run folder
node factory/tools/factory.mjs check-plan <run-id>           # find gaps, loops and unsafe parallel work
node factory/tools/factory.mjs approve <run-id> <gate>       # people only: design, plan or release
node factory/tools/factory.mjs check-approval <run-id> <gate>
node factory/tools/factory.mjs drift <run-id>                # compare the plan with what changed
node factory/tools/factory.mjs status <run-id>
```

`approve` needs a real terminal and asks you to type the run ID. That stops accidents, not a determined agent.
Use branch protection and required reviews for real enforcement.

## Starting a run

Open the repo in Orca, start Claude Code, and type `/factory-run <what you want to build>`.
To run one stage by hand, call its skill: `/factory-plan` in Claude Code or `$factory-plan` in Codex.

For small, low-risk changes, skip the factory.
