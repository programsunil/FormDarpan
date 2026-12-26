---
name: live-bhejo
description: जाँची हुई साइट ऑनलाइन भेजना। सिर्फ मालिक खुद लिखकर चलाए।
disable-model-invocation: true
---

The owner typed this. It approves sending the release that was prepared and shown to them. It does not approve anything new that comes up on the way, and nothing about domain, DNS, money or messages.

1. There must be a finished `live-taiyari` for exactly this commit, with the answer "ready". If the commit is a different one, or there is none, stop and say so.
2. In `02-Website`: `node tools/publish.mjs`.
   - Exit code 1: stopped by a problem. Report it. Do not work around it.
   - Exit code 2: the program asks about something unusual. Put each question to the owner in plain Hindi and wait. Use `--accept <code>` only after their yes, and only with the code that belongs to these questions.
3. Exit code 0: tell the owner the number of pages and where they go, and get a last yes. Then `node tools/publish.mjs --send`. The code from before no longer fits if anything changed; then ask again.
   **First launch:** the live check cannot pass yet, because the host project and the address are made after this first sending. Stop here and take the owner through parts ग and घ of `03-Hosting/02-site-live-karne-ke-kadam.md`. Go on with step 4 when the address opens. Afterwards: uptime alert with one test alert, then Search Console (`03-Hosting/03-live-hone-ke-baad.md`).
4. Wait about two minutes, then `node tools/check-live.mjs`. Open home, one post and the list of vacancies at the real address, at phone width too.
5. Something wrong for readers: say it at once and propose the way back from the prepared notes. Going back is also a release and needs the owner's yes.
6. Write commit, time, page count and the result of the live check into `docs/PROJECT_STATUS.md`. Report only an address that you opened yourself.
