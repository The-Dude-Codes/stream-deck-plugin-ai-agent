---
name: factory-spec
description: Turn an idea, ticket or bug into a numbered, testable spec for a factory run. Use for the spec stage.
---

# Spec

Output: `factory/runs/<run-id>/spec.md`, using `factory/templates/spec.md`.

1. Read the request, the code it affects, `docs/decisions/` and `docs/learnings.md`.
2. Ask the person only about choices that change what gets built. Group the questions and suggest an answer for each.
3. Write requirements as `### R1: <title>`, numbered in order. Each needs acceptance checks that a test or a person can
   confirm with yes or no. Replace words like "fast" or "easy" with something measurable.
4. Say what is out of scope. Cover errors, permissions, data changes and rollback where they apply.
5. Record choices that ruled something out in `decisions.md`.

Describe what must be true, not how to code it. Don't leave a guess in the spec: ask, or list it under Open questions.
The stage is done when Open questions is empty.
