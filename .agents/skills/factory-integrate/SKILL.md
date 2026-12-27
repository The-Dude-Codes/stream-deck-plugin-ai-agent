---
name: factory-integrate
description: Merge finished factory tasks into the run branch in planned order. Use for the integrate stage.
---

# Integrate

Output: `integration.md`, a short log of merge order, conflicts and how each was resolved.

1. Work on branch `factory/<run-id>`. Merge task branches in dependency order, one at a time.
2. Don't merge a task without a complete report.
3. Run `factory/check.sh quick` after each merge. If it fails, fix or revert that merge before the next one.
4. Resolve simple conflicts by keeping the intent of both tasks. If they disagree about behaviour, stop and ask.
5. Log every conflict. A conflict between parallel tasks means the plan missed a dependency, so note it in `learnings.md`.

Never merge to the default branch in this stage.
