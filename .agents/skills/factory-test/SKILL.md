---
name: factory-test
description: Run the full test stage for a verified factory run, including regression, integration and user flows. Use after verify passes.
---

# Test

Output: `test.md`, using `factory/templates/test.md`.

1. Run `factory/check.sh full` and record the command, commit and result.
2. Test the main user flows end to end, then the failure cases: bad input, no permission, timeouts and repeated actions.
3. Test existing features near the change.
4. For UI work, check small screens, keyboard use and every state in the design.
5. For data changes, run the migration and the rollback on realistic but made-up data.
6. List what a person should try by hand, in five steps or fewer.

Rerun a flaky test once and record both results. Don't call it a pass without explaining the first failure.
Report bugs with steps to reproduce. Don't fix them here. End with `Verdict: PASS` or `Verdict: FAIL`.
