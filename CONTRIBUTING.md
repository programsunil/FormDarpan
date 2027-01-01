# Working On FormDarpan · Developer Guide

Thank You For Helping. This Page Is All You Need To Start; Details Are In [docs/](docs/).

## Start In Five Minutes

You Need **Node.js 24.7 Or Newer** And **Git**. There Is Nothing To Install: The Project Has Zero Packages.

```sh
git clone https://github.com/programsunil/FormDarpan.git
cd FormDarpan
git config core.hooksPath 02-Website/tools/git-hooks
cd 02-Website
node build.mjs
node preview.mjs
```

The Website Is Now On <http://127.0.0.1:4701>.

For The Admin Panel Run `node admin/server.mjs` And Open The Address It Prints After `PANEL:`. The Address Is A New One Each Time, For Safety, And Works On Your Computer Only. On The First Start You Make Your Own Login With The Setup Code From The Same Window. It Is Kept In `02-Website/data/`, Which Is Never In Git.

## Where Things Are

| Part | Folder |
|---|---|
| Frontend: Templates, Styles, Browser Script | [02-Website/src/templates](02-Website/src/templates), [02-Website/src/assets](02-Website/src/assets) |
| Site Generator And Shared Rules | [02-Website/build.mjs](02-Website/build.mjs), [02-Website/src/lib](02-Website/src/lib) |
| Admin Panel: Server (Backend) And Screens | [02-Website/admin](02-Website/admin), [02-Website/admin/ui](02-Website/admin/ui) |
| Content: Posts, Pages, List Of Vacancies | [02-Website/content](02-Website/content) |
| Tools: Publish, Checks, Backup | [02-Website/tools](02-Website/tools) |
| Tests | [02-Website/tests](02-Website/tests) |

How The Parts Fit Together: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Shape Of The Data: [docs/DATA_AND_API.md](docs/DATA_AND_API.md). What Is Open: [docs/PROJECT_STATUS.md](docs/PROJECT_STATUS.md).

## Send A Change

1. Press **Fork** On GitHub And Clone Your Own Copy: `git clone https://github.com/YOUR-NAME/FormDarpan.git`. Only The Owner Can Write To This Repository.
2. Make A Branch: `git switch -c short-name`.
3. Change One Thing, With A Test For New Logic.
4. Run All Tests In `02-Website`: `node tools/run-tests.mjs` (About Four Minutes).
5. Push To Your Copy And Open A Pull Request Here. Say What You Changed And What You Did Not Check. GitHub Runs The Tests Again; The Owner Looks At It And Merges.

You May Copy And Change The Code For This Purpose. Everything Else Stays As The [LICENSE](LICENSE) Says.

## Checking The Code

A Good Order For A Review, The Riskiest Part First:

| Look At | Ask |
|---|---|
| [admin/server.mjs](02-Website/admin/server.mjs) And [docs/SECURITY.md](docs/SECURITY.md) | Can Anyone Get Past The Sign-In, The Phone Code Or The Address Check? |
| [src/lib/strict.mjs](02-Website/src/lib/strict.mjs), [src/lib/headers.mjs](02-Website/src/lib/headers.mjs) | Can A Post Bring Foreign Code Into A Page? |
| [src/lib/vacancies.mjs](02-Website/src/lib/vacancies.mjs) | Does A Wrong Date Or An Unofficial Address Get Through? |
| [build.mjs](02-Website/build.mjs), [src/assets/list.js](02-Website/src/assets/list.js) | Is It Still Fast With Twice As Many Vacancies? |
| [Tests](02-Website/tests) | Which Case Has No Test? |

Write What You Find As An [Issue](https://github.com/programsunil/FormDarpan/issues/new/choose), One Per Finding, Or Send The Repair As A Pull Request. Work Nobody Is On: "Open, Nobody On It" In [docs/PROJECT_STATUS.md](docs/PROJECT_STATUS.md).

## Rules That Do Not Bend

- No Packages, No CDN Files, No Trackers, No Login For Readers.
- No Fact Without The Official Notice. News Sites Only Tell That Something Came Out.
- Never Commit `02-Website/data/`, Keys Or Passwords.
- Do Not Weaken A Test Or A Security Header To Get Past It.
- Every Text Of The Project Is In English Only Since 2 January 2027, By Order Of The Owner. Only The Chat With The Owner Stays In Hindi.
- Only The Owner Puts The Website Online.

Found A Security Problem? Please Tell The Owner Privately, Not In A Public Issue. See [docs/SECURITY.md](docs/SECURITY.md).

The Code Is Public To Read, But It Is Not Open Source.
