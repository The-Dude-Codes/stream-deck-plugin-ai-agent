---
name: factory-design
description: Design the user interface for a factory run before planning. Use when a run changes anything a user sees or interacts with.
---

# Design

Input: `spec.md`. Output: `design.md` and mockups in `design/`, using `factory/templates/design.md`.

1. Look at the existing screens, components and design tokens first. Reuse them, and justify anything new.
2. Map each user-facing requirement to a screen or flow.
3. For anything with real choices, offer two or three directions with trade-offs, then let the person pick.
4. Mock up the chosen direction as simple HTML or images in `design/`. Never use real customer data.
5. Cover every state: loading, empty, error, success, no permission, long text and small screens.
6. Check WCAG 2.1 AA: keyboard use, focus order, contrast, labels and error messages.
7. If design shows the spec is wrong or incomplete, update the spec with the person before finishing.

The person approves gate `design`, which covers the spec and design together.
