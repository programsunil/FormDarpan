---
name: live-taiyari
description: FormDarpan को ऑनलाइन भेजने की पूरी तैयारी, भेजने से ठीक पहले तक। Use when the owner says "लाइव की तैयारी करो", "साइट ऑनलाइन करनी है", "prepare the release". It never sends.
---

This skill ends before anything leaves the computer.

1. Is there a final audit for this commit or one shortly before it? If not, run `antim-jaanch` first.
2. Go through the owner's points in `README.md` and `00-Yojana/04-charan-jokhim-hisab.md`: domain really registered (look in the registry, do not take a receipt for it), panel login set up, name, city and e-mail filled in, lawyer asked, two-step login on the accounts. An open one means: not ready, and what the next step is.
   Also: is `02-Website/live` linked to GitHub (`git -C 02-Website/live remote -v`), and does the host project exist? If the site was never online, this is the **first launch**: the order is the table in section 5 of `docs/DEPLOYMENT.md`, and the owner's steps are in `03-Hosting/02-site-live-karne-ke-kadam.md`. "Site live" and "Google" in the README come after sending, so they do not count as open here. Say in the report that it is a first launch.
3. All tests pass on a clean commit.
4. Make a backup and try restoring it on a throwaway copy. Compare the number of posts and vacancies.
5. Try the publishing scan on a throwaway copy, never in the real project: a run there writes `live/` and remembers the state.
6. Write down: commit, number of pages, what changed for readers, how to go back, what will be looked at in the first hour.
7. Report to the owner in Hindi with one clear answer: ready, or not ready and why. The owner then sends with the buttons in the panel, or types `/live-bhejo`.
