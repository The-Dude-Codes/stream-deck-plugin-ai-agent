---
name: factory-plan-review
description: Challenge a factory plan before people approve it. Use for the plan review stage, with a different agent from the planner.
---

# Plan review

You did not write this plan. Try to find where it breaks. Don't rewrite it.
Output: `plan-review.md`.

Check against the spec and the actual code:

- **Coverage:** is every requirement and acceptance check delivered by a task?
- **Hidden coupling:** do "parallel" tasks share config, generated files, lock files, routes, migrations or test data?
- **Order:** does anything depend on work scheduled later?
- **Size:** is any task too big to finish and test in one session?
- **Risk:** are migrations, permissions, security and rollback handled, and early enough?
- **Simpler path:** could fewer tasks or streams do the same job?

List each finding as **Blocking** or **Suggestion**, with evidence and the smallest fix.
If you find nothing blocking, say what you checked. The planner answers each finding in the same file.
