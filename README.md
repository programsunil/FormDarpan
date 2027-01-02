![FormDarpan: Government Recruitment, Admit Card, Result](03-Hosting/brand/x-header-1500x500.png)

# FormDarpan

[![Tests](https://github.com/programsunil/FormDarpan/actions/workflows/tests.yml/badge.svg)](https://github.com/programsunil/FormDarpan/actions/workflows/tests.yml)

**Government Recruitment, Admit Card And Result, Matched With The Real Notice, In Simple English.**
A Static Portal For Indian Government Vacancies, Checked Against The Official Notices. Plain Node.js (24.7 Or Newer), Zero Packages, No Reader Login, No Trackers.

**[Developers Start Here](CONTRIBUTING.md)** · [Architecture](docs/ARCHITECTURE.md) · [Status](docs/PROJECT_STATUS.md) · [Security](docs/SECURITY.md) · [Changes](CHANGELOG.md)

## Website

| Home | All Jobs |
|---|---|
| ![Home Page With The Number Of Open Jobs And Last Dates](docs/screens/home.png) | ![List Of All Open Jobs With Filters](docs/screens/jobs.png) |

| Phone | Phone, Jobs | Phone, Dark |
|---|---|---|
| ![Home Page On A Phone](docs/screens/phone-home.jpg) | ![Job List On A Phone](docs/screens/phone-jobs.jpg) | ![Home Page On A Phone In Dark Colours](docs/screens/phone-dark.jpg) |

## Admin Panel

Runs On The Owner's Computer Only, Not On The Internet. The Pictures Show Test Data.

| Sign In | Today | Posts |
|---|---|---|
| ![Sign-In Page Of The Panel](docs/screens/admin-login.jpg) | ![Today Page With Counts](docs/screens/admin-today.jpg) | ![List Of Posts](docs/screens/admin-posts.jpg) |

## Follow FormDarpan

| Channel | Link |
|---|---|
| Telegram Channel | [t.me/formdarpan](https://t.me/formdarpan) |
| Telegram Bot | [@formdarpan_post_bot](https://t.me/formdarpan_post_bot) |
| WhatsApp Channel | [Open The Channel](https://whatsapp.com/channel/0029VbEQjUrId7nGnzPKyq3V) |
| YouTube | [@formdarpan](https://www.youtube.com/@formdarpan) |
| Instagram | [@formdarpan](https://www.instagram.com/formdarpan/) |
| Facebook | [FormDarpan](https://www.facebook.com/profile.php?id=61598195678043) |
| X | [@formdarpan](https://x.com/formdarpan) |
| LinkedIn | [FormDarpan](https://www.linkedin.com/company/formdarpan/) |

Private Service, Not Government. We Never Ask For Money, An OTP Or A Password.

## Run It

Node.js 24.7 Or Newer. Nothing To Install.

```sh
git clone https://github.com/programsunil/FormDarpan.git
cd FormDarpan/02-Website
node build.mjs
node preview.mjs
```

Website: <http://127.0.0.1:4701>. Admin Panel: `node admin/server.mjs`, Then Open The Address It Prints. All Tests: `node tools/run-tests.mjs`.

## What Is Inside

- **Frontend:** Static Pages In English, Search And Filters In The Browser That Remember The Last Choice, Marks For New Vacancies, Light And Dark, Visited Pages Open Offline
- **Backend:** Site Generator And Local Admin Panel In Plain Node.js, Sign-In With Password And Phone Code
- **Data:** 2,795 Vacancies And Full Posts, Each With Its Official Source
- **Quality:** 435 Tests, Checks For Accessibility, Links And Security Headers

## Code By Language

| Language | Where | What It Does |
|---|---|---|
| Node.js (JavaScript On The Computer) | [build.mjs](02-Website/build.mjs), [src/lib](02-Website/src/lib), [src/templates](02-Website/src/templates), [tools](02-Website/tools) | Makes Every Page, Checks Every Fact And Link, Prepares The Release |
| Node.js, Backend | [admin](02-Website/admin) | Admin Panel: Sign-In, Phone Code, Posts, Backups, Notices |
| JavaScript In The Browser | [src/assets](02-Website/src/assets), [admin/ui](02-Website/admin/ui) | Search, Filters, Saved Jobs, Age And Photo Tools, Offline Pages |
| CSS | [style.css](02-Website/src/assets/style.css), [admin.css](02-Website/admin/ui/admin.css) | Phone First, Light And Dark, Big Letters |
| HTML | [src/templates](02-Website/src/templates), [index.html](02-Website/admin/ui/index.html) | The Pages Are Written By The Templates; Ready HTML Is Built On Your Computer |
| Python And Shell | [08-Khoj](08-Khoj) | Read Official Notices: Find Links, Text And Pictures Of PDF Files |
| Batch (Windows) | [02-Website](02-Website) | One Double Click For Each Daily Task |
| YAML | [.github](.github) | All Tests Run On GitHub After Every Change |
| JSON | [content](02-Website/content) | The Data: Vacancies, Posts, Exam Calendar |

Rules For AI Tools: [CLAUDE.md](CLAUDE.md), [AGENTS.md](AGENTS.md), [HANDOFF.md](HANDOFF.md)

## Where Everything Is

This Folder Has The Research, The Whole Code Of The Website And A Guide For Every Task. The Website Now **Runs On This Computer Only, It Is Not On The Internet**.

## What Is Not On GitHub

Login, Keys And Backups (`02-Website/data`), Private Notes (`09-Niji`), And The Downloaded Notices And Pages Of `08-Khoj` (They Belong To The Government Sites). Our Own Programs In That Folder Are Here. Keep Their Copy With **8-poori-copy-USB.bat** And A Separate Backup.

## To See It Now

In The Folder `02-Website`:

| Press | What Happens |
|---|---|
| **2-site-dekhen.bat** | The Website Opens In Your Browser |
| **1-admin-kholen.bat** | The Admin Panel Opens, Where You Add Posts |
| **8-poori-copy-USB.bat** | A Full Locked Copy Is Made On A Pen Drive, Once A Week ([How](06-Security/04-backup-aur-wapsi.md)) |

## Folders

| Folder | What It Is | When To Read |
|---|---|---|
| [00-Yojana](00-Yojana/01-kya-bana-rahe-hain.md) | Whom The Site Is For And What It Is, [Check List](00-Yojana/02-jaanch-soochi.md) Of 21 Points, [Recruitment Report For All Of India](00-Yojana/07-pure-bharat-ki-report.md), [List Of Accounts](00-Yojana/03-khaton-ki-suchi.md) | **Read This First** |
| [01-Research](01-Research/) | Research And Sources On The Market, Earnings, SEO, Law, Security, Hosting | When You Want To Know Something In Depth |
| [02-Website](02-Website/README.md) | Code Of The Website And The Admin Panel | Daily Work Starts Here |
| [03-Hosting](03-Hosting/01-naam-aur-domain.md) | Name, Domain, Making The Site Live | At Launch Time |
| [04-Updates](04-Updates/01-roz-ka-kaam.md) | How To Add New Notices Every Day. **[Publish The First Post From Here](04-Updates/00-pehli-post-chhapen.md)**. The Guides For The [Ready Draft](04-Updates/03-taiyar-draft.md) And The [List Of All Recruitments](04-Updates/05-bharti-suchi.md) Are Also Here | Daily |
| [05-Legal](05-Legal/01-launch-se-pehle.md) | Legal List, Ready Replies To Complaints | Before Launch |
| [06-Security](06-Security/01-shuruaati-suraksha.md) | Safety Of The Computer And Accounts, Backup, What To Do If Hacked | **Before Everything** |
| [07-Suggestions](07-Suggestions/01-mere-sujhav.md) | My Suggestions And Next Steps | Once, For Sure |
| [08-Khoj](08-Khoj/README.md) | Tools To Find Recruitments, And Raw Data | No Need To Read, It Is For The Work Of Claude |

## Steps To Launch, In This Order

1. [ ] Windows Update And Safety Of Accounts: [06-Security](06-Security/01-shuruaati-suraksha.md)
2. [ ] Fix The Name (Get It Checked By A Trademark Lawyer Too), Then Take The Domain: [03-Hosting Step 1](03-Hosting/01-naam-aur-domain.md)
3. [X] Fill Your Name, City And E-Mail In The Admin Panel (Filled On 27 December 2026; The E-Mail Will Work Once The Domain Is There)
4. [ ] Ask A Lawyer The "Before Launch" Points, The List Is Here: [05-Legal](05-Legal/01-launch-se-pehle.md)
5. [ ] Make The Site Live: [03-Hosting Step 2](03-Hosting/02-site-live-karne-ke-kadam.md)
6. [ ] Add It To Google: [03-Hosting Step 3](03-Hosting/03-live-hone-ke-baad.md)
7. [ ] 2 To 5 Correct Posts Every Day: [04-Updates](04-Updates/01-roz-ka-kaam.md)
8. [ ] Apply For AdSense When There Are 30-50 Complete, Checked Posts
