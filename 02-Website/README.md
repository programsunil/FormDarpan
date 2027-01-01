# Website And Admin Panel

Everything Is Our Own Code (HTML, CSS, JavaScript And Node.js). No WordPress, No Database, No Packages Made By Others. So There Are Very Few Ways To Hack It, And The Site Is Very Light.

## Buttons

| File | What It Does |
|---|---|
| `1-admin-kholen.bat` | Open The Admin Panel (Add Posts, Settings, Send Live) |
| `2-site-dekhen.bat` | See The Website On Your Own Computer |
| `3-sab-test-chalayen.bat` | All Automatic Tests |
| `4-live-site-janchen.bat` | Check That Nobody Has Tampered With The Live Site |
| `5-backup-wapas-layen.bat` | Bring Back An Old Backup |
| `6-password-bhool-gaye.bat` | You Forgot The Password Or Lost The Phone |
| `7-link-janchen.bat` | Check That All Official Links Of The Posts Work And Go To The Right Site |
| `8-poori-copy-USB.bat` | A Locked Copy Of The Whole Project On USB |
| `9-poori-jaanch.bat` | All Checks Together, With A Written Report |
| `10-github-par-bhejen.bat` | Send The New Content Of The Day To GitHub, And Nothing Else |
| `11-aaj-ka-update.bat` | The Full Daily Work: Find New Notices, Build The Site, Check It, Send To GitHub Only If All Is Well. It Also Runs By Itself Every Night At 9 |

Keep The Black Window That Opens Until The Work Is Finished.

## How It Works

1. You Write A Post In The Admin Panel. It Becomes A File In `content/posts`.
2. When You Press **Build Site**, Full Pages Are Made From Those Files (`dist`).
3. When You Press **Send Live**, The Pages Get A Safety Check And The Ready Pages Go From The `live` Folder To GitHub, And From There To Cloudflare.

The Admin Panel Opens Only On This Computer. It Has No Address On The Internet, So No Person Outside Can Open It.

## Folders

| Folder | What It Is | Goes To GitHub? |
|---|---|---|
| `content` | Posts And Policy Pages | No |
| `data` | Login, Backups, Old Versions, Records | **Never. Do Not Give It To Anyone** |
| `dist` | The Site Built For Viewing | No |
| `live` | The Checked Site That Is Sent Live | Yes, Only This |
| `src`, `admin`, `tools`, `tests`, `build.mjs` | Code | No |
| `official-domains.json` | Checked Official Sites Outside `.gov.in` (IBPS, LIC, Bihar Board…) | No |
| `site.config.json` | Name, Address, E-Mail. Change It In **Settings** Of The Admin Panel | No |

## Keep In Mind

- Do Not Run `npm install …` Because Someone Tells You To. This Site Needs No Packages.
- Do Not Change Anything By Hand Inside `dist` And `live`. It Is Erased At The Next Build.
- Take The LTS Version Of Node.js From nodejs.org And Update It Two Or Three Times A Year. If It Is Too Old, The Panel And The USB Copy Say So Before They Run. Your Posts Stay Safe.
