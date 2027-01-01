---
name: batch-jaanch
description: Check of a finished batch in FormDarpan - look at the changes and tests yourself before you trust a report, join them, update the status files. Use after workers report back, or when the owner says "check it", "is the batch done?", "review the batch".
---

Work inside `d:\Research Website\Research Website`.

1. For every worker report read the diff itself: only its own files, nothing removed that was not asked for, no test loosened, no rule in `strict.mjs` widened without a reason.
2. Join in order of dependence. Two versions of one file are read and combined by hand, never settled by taking one side.
3. Test the joined state in `02-Website`: first the touched test files (`node --test tests/<name>.test.mjs`), then `node tools/run-tests.mjs`. For pages also build to a scratch folder (`node build.mjs --out <scratch>`) and run `node tools/check-screen.mjs <folder> <page>/`. Copy the counts as printed.
4. Run an `independent-reviewer` subagent (per `.claude/agents/independent-reviewer.md`) to check the claims on that commit. Add `security-reviewer` if panel, tools, headers, links or typed text were touched.
5. Repair what they prove, then run the affected tests again. After two failed attempts at the same fault, stop and describe it to the owner.
6. Update `docs/PROJECT_STATUS.md`, the touched rows of `docs/REQUIREMENTS_TRACEABILITY.md` and `CHANGELOG.md`. PASS only with the command that ran or file and line. Behaviour changed: privacy policy and its date too.
7. Small local commit. No push.
8. Tell the owner in simple Hindi: what works now, what was not checked, what waits for them.
