---
name: live-bhejo
description: Send the checked site online. Run it only on a clear order of the owner.
---

Work inside `d:\Research Website\Research Website`. Only run this when the owner explicitly approves sending the prepared release. It does not approve anything new that comes up on the way, and nothing about domain, DNS, money or messages.

**Where:** only in the main folder of the project (first line of `git worktree list`), on branch `main`, in its `02-Website`. A worktree has no `live/` and no `data/`; the program would take it for a new computer.

**First launch:** if `live/.git` is missing or the site was never online, the steps below do not fit yet. Go through `03-Hosting/02-site-live-karne-ke-kadam.md` with the owner, part by part. Accounts, domain and linking are done by the owner. The host is connected only after the first sending, so the live check comes last, when the address opens, and not two minutes after sending. Then the uptime alert with one test alert, then Search Console (`03-Hosting/03-live-hone-ke-baad.md`).

1. Look for the entry of the release in `docs/PROJECT_STATUS.md` with the answer "ready" and its commit. Go on only if both are true, otherwise stop and say what is different:
   - `git status --short` is empty. The program builds from the files on disk, not from the commit, so a post saved since then would go out unchecked.
   - `git diff --name-only <that commit> HEAD` shows nothing outside `docs/` and `00-Yojana/`.
2. Tell the owner in two sentences what goes out (pages, what changed) and get the last yes.
3. `node tools/publish.mjs --send`. Send directly: preparing first asks the same questions a second time.
   - Exit code 2: nothing was written. Put each question to the owner in plain Hindi and wait. After their yes: `node tools/publish.mjs --send --accept <code>`, with the code printed under exactly these questions.
   - Exit code 1: a problem stopped it. Report the exact words and do not work around it. If it says that the tests did not run on this program, run `node tools/run-tests.mjs` and start this step again. Nothing new is online then, with one exception: if it says that the files that reached GitHub are different from the files we checked, something did go out and may be tampered with; follow `06-Security/03-hack-ho-jaye-to.md` at once.
   - Exit code 0: sent.
4. After about two minutes `node tools/check-live.mjs`. If it complains, wait five more minutes and run it once more; the host may be slow. Then open home, one post and the list of vacancies at the real address, at phone width too.
5. Still wrong after the second check: say it at once and propose the way back from the release entry. Going back is also a release and needs the owner's yes.
6. Write time, page count and the result of the live check into the release entry. Report only an address that you opened yourself.
