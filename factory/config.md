# Factory settings

The planner and plan reviewer must differ. So must the builder and verifier.

| Stage | Agent |
|---|---|
| Orchestrator, spec, design | claude |
| Plan | claude |
| Plan review | codex |
| Build | claude |
| Integrate | claude |
| Verify | codex |
| Test | codex |
| Release, learn | claude |

- Most tasks at once: 2 (set `maxParallel` in plan.json, and raise it after a few clean runs)
- Retries for a failed worker: 1
- Verify and fix rounds before asking a person: 2
- Never give agents: customer or patient data, production credentials, or permission to bypass branch protection
