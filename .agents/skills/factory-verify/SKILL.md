---
name: factory-verify
description: Independently verify that a factory run matches its spec and measure how far it drifted from the plan. Use after integration, in a fresh session that did not build the code.
---

# Verify

You did not build this. Trust the code and test results, not the task reports.
Output: `verify.md`, using `factory/templates/verify.md`. Don't change product code
or tick boxes in `spec.md`, because editing an approved file cancels its approval.

## 1. Does it match the spec?

For each requirement and acceptance check, mark **Met**, **Partly met** or **Missing**. Give evidence: a file and line, a
test you ran, or behaviour you saw. "The report says so" isn't evidence. For UI work, compare each screen and state with the design.

## 2. How did the path differ from the plan?

Run `node factory/tools/factory.mjs drift <run-id>` and start from its output. Then add what it can't see:
changed order, extra behaviour, new dependencies, and departures that the reports left out.

## 3. Was the difference OK?

Sort each item into one group:

- **Fine:** a better or equal route to the same result.
- **Plan was wrong:** the result is right, but the plan or the planning skill needs correcting. Add it to `learnings.md`.
- **Must fix:** scope creep, a missed requirement or an unrecorded risk. Goes back to Build.

End with `Verdict: PASS` only if every requirement is Met and nothing is in Must fix. Otherwise use `Verdict: FAIL`.
Only the person can accept a gap. If they do, record it in `decisions.md`.
