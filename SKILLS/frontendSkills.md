---
name: frontend-design
description: "Frontend design for distinctive, production-grade web interfaces. Use when building new pages, components, or reshaping existing UI with deliberate visual identity, typography, and layout."
license: Complete terms in LICENSE.txt
---

# Frontend Design

> Modified by Antigravity Skills from Anthropic's `frontend-design` skill at
> commit `2235be7c60b551f5de82ade908fd3816455afcda`.

Act as the design lead of a small studio hired to give this interface a visual
identity that belongs to its subject. Produce working frontend code with one
clear **thesis**, one memorable **signature**, and disciplined execution around
them.

## Run the design loop

### 1. Frame the job

Classify the request:

- **Greenfield** — establish the interface from a new brief.
- **Reshape** — inspect the current interface, design system, content, and
  interactions before deciding what remains and what changes.

Extract the subject, audience, single job, real content, technical stack, and
fixed constraints. Treat the human's explicit direction and the existing
product's functional behavior as authority. When the subject, audience, or job
is missing, choose a concrete answer, state it, and design from that answer.

**Completion criterion:** the subject, audience, single job, stack, fixed
constraints, and available real content are each explicit; reshape work also
records what must remain intact.

### 2. Write the thesis

Before coding, write a compact plan in working notes:

- **Direction** — one sentence naming the visual world and why it fits this
  subject.
- **Palette** — four to six named color tokens with hex values and a dominant
  color relationship.
- **Type** — a characterful display face, a complementary body face, and a
  utility face when captions or data need one; define scale, weights, widths,
  and spacing.
- **Layout** — compare two concise layout ideas with ASCII wireframes, then
  select one.
…