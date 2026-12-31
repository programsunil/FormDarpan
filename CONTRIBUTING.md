# Working on FormDarpan · डेवलपर गाइड

Thank you for helping. This page is all you need to start; details are in [docs/](docs/).

## Start in five minutes

You need **Node.js 24.7 or newer** and **Git**. There is nothing to install: the project has zero packages.

```sh
git clone https://github.com/programsunil/FormDarpan.git
cd FormDarpan
git config core.hooksPath 02-Website/tools/git-hooks
cd 02-Website
node build.mjs
node preview.mjs
```

The website is now on <http://127.0.0.1:4701>.

For the admin panel run `node admin/server.mjs` and open the address it prints after `PANEL:`. The address is a new one each time, for safety, and works on your computer only. On the first start you make your own login with the setup code from the same window. It is kept in `02-Website/data/`, which is never in Git.

## Where things are

| Part | Folder |
|---|---|
| Frontend: templates, styles, browser script | [02-Website/src/templates](02-Website/src/templates), [02-Website/src/assets](02-Website/src/assets) |
| Site generator and shared rules | [02-Website/build.mjs](02-Website/build.mjs), [02-Website/src/lib](02-Website/src/lib) |
| Admin panel: server (backend) and screens | [02-Website/admin](02-Website/admin), [02-Website/admin/ui](02-Website/admin/ui) |
| Content: posts, pages, list of vacancies | [02-Website/content](02-Website/content) |
| Tools: publish, checks, backup | [02-Website/tools](02-Website/tools) |
| Tests | [02-Website/tests](02-Website/tests) |

How the parts fit together: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Shape of the data: [docs/DATA_AND_API.md](docs/DATA_AND_API.md). What is open: [docs/PROJECT_STATUS.md](docs/PROJECT_STATUS.md).

## Send a change

1. Ask the owner to add you as a collaborator, or fork the repository.
2. Make a branch: `git switch -c short-name`.
3. Change one thing, with a test for new logic.
4. Run all tests in `02-Website`: `node tools/run-tests.mjs` (about four minutes).
5. Open a pull request and say what you changed and what you did not check. The owner merges.

## Rules that do not bend

- No packages, no CDN files, no trackers, no login for readers.
- No fact without the official notice. News sites only tell that something came out.
- Never commit `02-Website/data/`, keys or passwords.
- Do not weaken a test or a security header to get past it.
- Every page speaks Hindi and English.
- Only the owner puts the website online.

Found a security problem? Please tell the owner privately, not in a public issue. See [docs/SECURITY.md](docs/SECURITY.md).

The code is public to read, but it is not open source: see [LICENSE](LICENSE).
