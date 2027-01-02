---
name: community-post
description: Put one post about the jobs of the day on every channel of FormDarpan (Telegram, YouTube, X, LinkedIn, Instagram, WhatsApp, Facebook). Use when the owner says "make the community post", "post everywhere", "schedule the next week".
---

Only the lead does this, and only when the owner asks for it in the chat. His request is the yes for these posts on his own channels, for nothing else.

1. In `02-Website`: `node tools/day-post.mjs <scratch folder>` for today, or with the days of the next week behind it. It writes `<day>.txt`, `<day>-short.txt` and `<day>.png`, a square with our mark. A post that does not age: `node tools/day-post.mjs <scratch folder> --card ../03-Hosting/brand/posts/before-you-apply.json`, or a new file beside it (`look`: none for lines, `tiles`, `versus` for right beside wrong; `tags` for the search words). One job as a post of its own: `node tools/day-post.mjs <scratch folder> --job <id> ...`; people find and pass on one job more easily than a list. Read the text before it goes out.
2. Look at the newest post and at the scheduled list of each channel first. A day that is there is not posted again.
3. Use the sign-ins that exist in the built-in browser. No sign-in: name it to the owner and go on with the next channel. Never enter a password, a code or the key of the bot.
4. Channels:
   - Telegram: with the key the evening round sends it. Without it: Schedule Message in the channel, 9:00 PM, and two large recruitments as single posts (`--job`) at 1:00 PM and 6:00 PM, each closing at least two days after its post, and add the days to `planned` in `data/telegram-daily.json`.
   - YouTube: channel page, Posts, the arrow beside Post, Schedule post, 9:15 PM. Full text. It takes only some posts a day, also scheduled ones; when it says so, stop and go on the next day.
   - X: the page https://x.com/compose/post/schedule, 9:30 PM. Set the time first and the day after it, because the time sets the day back. Short text.
   - LinkedIn page: `https://www.linkedin.com/company/145642864/admin/page-posts/published/?share=true`, the clock, the day from the calendar, 10:00 PM from the list, Next, the picture, full text last, Schedule. Instagram: the picture and a short caption; when it asks to confirm a human, stop, only the owner does that, and post there by hand from then on. WhatsApp channel: full text, pasted. Facebook page: as the page FormDarpan, "What's on your mind", picture, Schedule, day, 9:45 PM, Done, and the full text last; the button must say "Schedule post". The box for the day opens late: look at it before you type. When it asks about an event, take the original post; when it offers a call button, say "Not now", the number of the owner is private. The Meta Business Suite takes no picture from here.
   - For the owner's hand (Instagram, WhatsApp): lay picture and text of every post into `08-Khoj/post/instagram-whatsapp/` as `2027-01-03 1100 Documents Ready.txt` and `.png` (day, hour, title). The page "Channels" of the panel shows those of today with copy buttons. Write them for every day you schedule, each text at most 1,000 letters: WhatsApp cuts a caption at 1,024 without a word.
5. Read back every scheduled list: day, hour and text must belong together. Correct a wrong one before you go on.
6. Report in simple Hindi: where it went out, until which day posts wait, what was left out and why.

Never leave a program that presses buttons on these sites every day without a person: the accounts could be closed.
