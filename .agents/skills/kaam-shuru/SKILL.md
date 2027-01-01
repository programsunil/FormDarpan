---
name: kaam-shuru
description: Start new work or a new batch on FormDarpan - read the current state, choose the next batch, split the work among agents. Use when the owner says "start the work", "do the next work", "next batch", "start the next batch", or asks for a new feature that needs several workers.
---

You are the lead. Work inside `d:\Research Website\Research Website`.

1. Read `docs/PROJECT_STATUS.md`, `docs/REQUIREMENTS_TRACEABILITY.md` (either may be missing on an older branch; then say so and use `00-Yojana/02-jaanch-soochi.md`), `00-Yojana/01-kya-bana-rahe-hain.md` and `docs/AGENT_WORKFLOW.md`.
2. Look at the real state: `git status`, `git worktree list`, `git log --oneline -10`, and any other running sessions. Work that another session holds is not yours; tell the owner who has it.
3. Choose the batch. With a wish from the owner: is it in the written plan? If not, write it there first, with the reader problem it solves, or say why it should not be built. Without a wish: open points that block the launch come first, then those only waiting for work. Read the sections of `docs/MASTER_PROMPT.md` that belong to the batch. Points waiting for the owner are listed, not worked around.
4. Tell the owner in two or three Hindi sentences what this batch does and what it leaves alone. Ask only if the answer changes what you build.
5. Fix fields, addresses and routes before workers start. Give each worker a brief as described in `docs/AGENT_WORKFLOW.md` (using role definitions from `.claude/agents/`). At most three or four at once, one writer per file. If one session can do it in a few steps, do it yourself.
6. When the workers are back, go on with the skill `batch-jaanch`.
