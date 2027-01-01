# Security List: Checked Against OWASP ASVS

**What Is ASVS:** A List From OWASP, An Organisation Of Security Experts From All Over The World, Which Says What Security A Web Program Should Have. This Check Is Against **Level 1** Of [Version 5.0.0](https://asvs.owasp.org/) (30 May 2025), Which Is The Very First Level For Everyone. The List Was Taken From [OWASP's Own File](https://github.com/OWASP/ASVS/tree/v5.0.0/5.0) On 27 December 2026.

**What Is Checked:** The **Admin Panel** On Your Computer. The Website Has No Login At All, So Most Points Do Not Apply There.

**Who Did It:** AI, By Reading The Code And Tests. This Is Not A Check By An Outsider, And "Yes" Does Not Mean It Is Impossible To Break. It Means The Point Is In The Code And Can Be Seen At The Place Written Below.

| Mark | Meaning |
|---|---|
| Yes | It Is There, And The Proof Is Written |
| Partial | Something Is There, Something Remains. What Remains Is Written There |
| No | It Is Not There |
| Not Applicable | We Do Not Have That Thing At All |

**Result, 43 Points Of Level 1:** 35 Yes, 4 Partial, 0 No, 4 Not Applicable.

The "Test" Names Are Of The Files In `02-Website/tests`. `3-sab-test-chalayen.bat` Runs All Of Them.

## 1. Login (V6)

| Number | What Is Needed | Status | Where It Is |
|---|---|---|---|
| 6.1.1 | It Is Written How Someone Who Keeps Guessing The Password Is Stopped | Yes | Written Right Here: A 1 Minute Lock On 5 Wrong Tries, Then Double On Every Mistake, At Most 60 Minutes. Wrong Tries While Changing The Password Are Counted In This Too. If You Yourself Are Locked Out, `6-password-bhool-gaye.bat` |
| 6.2.1 | Password At Least 8 Characters (15 Advised) | Yes | At Least 12, `passwordProblem` In `admin/auth.mjs`. **You Keep More Than 15** |
| 6.2.2 | The Password Can Be Changed | Yes | "Security And Backup" Of The Panel |
| 6.2.3 | On Changing, Ask Both Old And New | Yes | `changePassword`: Old And New Password, With The Phone Code Too; The New One Twice In The Form. A New Password The Same As The Old Does Not Work. Test `auth`: "A New Password Needs The One-Time Code Too...", "The Old Password Is No New One...", Test `admin`: "Password Route..." |
| 6.2.4 | Match With A List Of The 3,000 Most Common Passwords | Partial | 70 Common Words, About 950 Names, Places, Gods And Goddesses, Slogans And Exam Words In Hindi And English Letters, Rows Of Keys (Two Rows Alternately Too, Like `1a2s3d4f`), Counting (In Hindi Digits Too), Repeated Pieces, Clusters Of One Letter And Changed Writing Like `P@ssw0rd` Are Caught; Test `auth`: "Weak Passwords Are Refused By Kind...", "Names, Gods, Slogans...", "A Well-Known Phrase Is No Password...". From 27 December 2026 About 390 Famous Sentences Are Also Stopped, Like `correcthorsebatterystaple`. These Lists Are Our Own; No Outside List Of 3,000 Was Used |
| 6.2.5 | No Condition Of Some Kind Of Character | Partial | No Condition Of Capital Letters Or Signs. But After Removing The Weak Parts 10 Letters Or 14 Signs In Total Must Remain, So A Short One Or One Of Digits Only Does Not Work. This Is On Purpose |
| 6.2.6 | Password Stays Hidden While Writing | Yes | `admin/ui/admin.js`, `type: 'password'` |
| 6.2.7 | Pasting And Password Manager Work | Yes | Same File: No Block On Pasting, `autocomplete` Is Set On The Fields |
| 6.2.8 | Match The Password Just As Written | Partial | Does Not Cut Or Change Capitals. But Brings Look-Alike Unicode Characters Into One Form (NFKC), So That The Same Password Works On Another Keyboard Too. This Is On Purpose |
| 6.3.1 | A Real Arrangement To Stop Guessing | Yes | Test `auth`: "Repeated Guesses Lock The Login, Also After A Restart And When Sent Together" |
| 6.3.2 | No Ready-Made Account Like "admin/admin" | Yes | You Make The First Login; Test `auth`: "Setup Cannot Be Claimed Without The Code From The Window..." |
| 6.4.1 | The First-Time Code Is Random And Ends Quickly | Yes | Setup Code New Every Time, Useless As Soon As The Black Window Closes; 30 Minutes To Connect The Phone; Test `harden`: "Setup: Only Five Guesses At The Phone Code..." |
| 6.4.2 | No Questions Like "Name Of Your School" | Yes | There Is Nothing Like This |

There Are Also Two Things Beyond Level 1: The 6 Digit Phone Code Is Required At Every Login, And The Password Is Stored Changed With **Argon2id** (Test `auth`: "A New Login Uses Argon2id...").

## 2. Time After Login (V7)

| Number | What Is Needed | Status | Where It Is |
|---|---|---|---|
| 7.2.1 | The Program Checks Whether There Is A Login, Not The Browser | Yes | `admin/server.mjs`, `auth.session` On Every Request |
| 7.2.2 | The Key Of Every Login Is Made At That Time | Yes | `start` In `auth.mjs` |
| 7.2.3 | Key So Long That It Cannot Be Guessed (128 Bit) | Yes | 256 Bit, Same Place |
| 7.2.4 | A New Key On A New Login, And The Old One Ends | Yes | `admin/auth.mjs`: As Soon As A Correct Login Happens All Earlier Logins End. Test: `auth.test.mjs`, "A New Login Ends The Older One" |
| 7.4.1 | Key Useless On Logout Or When Time Is Over | Yes | 15 Minutes Idle Or 8 Hours In Total; Test `auth`: "Sessions End By Themselves" |
| 7.4.2 | All Logins End When The Account Is Removed | Yes | There Is Only One Account. A New Login Is Made Only By Closing The Panel, And Everything Ends As Soon As The Panel Closes; Also On Changing The Password |

## 3. Who Is Allowed To Do What (V8)

| Number | What Is Needed | Status | Where It Is |
|---|---|---|---|
| 8.1.1 | It Is Written Who Can Do What | Yes | [Structure Page](../00-Yojana/04-dhaancha.md): There Is Only One Role, Owner |
| 8.2.1 | Every Job Only For The Permitted One | Yes | Test `vacancies-admin`: "Nothing Works Without A Login, The CSRF Mark And Our Own Page"; Test `admin`: "Requests From Other Websites..." |
| 8.2.2 | One Person Cannot Open Another's Data | Not Applicable | There Is Only One Person |
| 8.3.1 | The Block Is In The Program, Not Only Hiding The Button | Yes | `server.mjs`: Login And Mark Checked Before Every Job |

## 4. Attack From The Browser Side (V3)

| Number | What Is Needed | Status | Where It Is |
|---|---|---|---|
| 3.2.1 | The Browser Does Not Run A Reply In The Wrong Form | Yes | `server.mjs`: `nosniff`, Strict CSP And `Sec-Fetch-Site` Check |
| 3.2.2 | Written Text Shows Only As Text, Does Not Become Code | Yes | There Is No `innerHTML` Anywhere In The Panel; Test `pages`: "Hostile Text In Every Field Is Shown As Text Only" |
| 3.3.1 | `Secure` And Correct Name On The Cookie | Yes | `__Host-sid`, `Secure`, `HttpOnly`, `SameSite=Strict`; Test `admin`: "Requests From Other Websites..." |
| 3.4.1 | "Https Only" For At Least One Year | Partial | Does Not Apply To The Panel (It Is On This Computer). **The Website Is Still On Step 1, That Is 5 Minutes.** At Step 4 It Will Be 2 Years ([When To Raise](../03-Hosting/03-live-hone-ke-baad.md)) |
| 3.4.2 | Other Sites Cannot Read Our Reply | Yes | The Panel Never Sends Such Permission. For The Website `src/lib/headers.mjs` |
| 3.5.1 | Another Site Cannot Press A Button In Your Name | Yes | Both Secret Mark (X-CSRF) And `Origin`; Same Test |
| 3.5.2 | Cannot Be Done Even By Sending A Plain Form | Yes | Only JSON And Only From Our Address; Same Test |
| 3.5.3 | Changes Only Through POST | Yes | The Six GET Jobs Change No Material Or Setting (Two Only Note On Which Day The Last Copy Was Seen On The Pen Drive); Test `vacancies-admin`: "Nothing Works Without A Login..." |

## 5. Checking What Is Written (V1 And V2)

| Number | What Is Needed | Status | Where It Is |
|---|---|---|---|
| 1.2.1 | Every Sign Made Safe While Going Into The Page | Yes | `src/lib/util.mjs`; Test `core`: "Text From A Post Can Never Become HTML" |
| 1.2.2 | Links Only Http And Https | Yes | `safeUrl`; Test `core`: "Only Plain Http(S) Links Are Accepted" |
| 1.2.3 | Data Going Inside Code Is Also Safe | Yes | `jsonForScript`, `util.mjs`; Test `pages`: "Hostile Text..." |
| 1.2.4 | Protection From Tampering In The Database | Not Applicable | There Is No Database |
| 1.2.5 | Written Text Cannot Become A Computer Command | Yes | `run` In `server.mjs`: Fixed Program, `shell: false`; Test `admin`: "Going Live Asks The Owner... Passes Only Fixed Options On" |
| 1.3.1 | Decorated HTML Is Cleaned | Not Applicable | The Panel Does Not Take HTML At All, Only Plain Text; Test `core`: "Small Text Format Stays Safe" |
| 1.3.2 | Nothing Like `eval` | Yes | Searched In `admin`, `src` And `tools`, Not One |
| 1.5.1 | Protection While Reading XML | Not Applicable | The Panel Does Not Read XML |
| 2.1.1 | It Is Written What Works In Which Field | Yes | [Structure Page](../00-Yojana/04-dhaancha.md) |
| 2.2.1 | Every Field Checked By A Fixed Rule | Yes | `checkPost` And `checkVacancy`; Test `core`: "Mistakes Seen On Real Portals Are Caught", Test `vacancies`: "Mistakes Keep A Row Off The Site" |
| 2.2.2 | The Check Is In The Program, Not Only In The Browser | Yes | `server.mjs` Checks Again While Saving; Test `harden`: "Posts: A List Instead Of Text Cannot Skip The Official-Site Check..." |
| 2.3.1 | A Middle Step Cannot Be Skipped | Yes | Scan And Confirmation Code Before Sending Live; A Count Before Changing Many Recruitments. Test `publish`: "Planted File Or Code Stops It...", Test `vacancies-admin`: "Many Rows At Once..." |

## 6. Record Of Work (V16)

**This Part Has Not A Single Point Of Level 1.** Below Are Those Points Of Level 2 That Are Useful For A One-Person Panel Too. They Are Not Added To The Count Above.

| Number | What Is Needed | Status | Where It Is |
|---|---|---|---|
| 16.1.1 | It Is Written What, Where And How Many Days Is Recorded | Yes | Last Table Of [Regular Check](02-niyamit-jaanch.md) |
| 16.2.1 | When And What In Every Line | Yes | `log` In `admin/store.mjs` |
| 16.2.2 | Time From One Clock | Yes | In UTC. Keep The Computer Clock "Automatic" |
| 16.2.5 | Password Or Token Does Not Go Into The Record | Yes | Test `admin`: "Telegram: Sends Only Published Posts And Never Shows The Token" |
| 16.3.1 | Both Correct And Wrong Logins Are Recorded | Yes | `server.mjs`: "Login", "Login Failed", "With A Recovery Code"; Tries During The Lock And Wrong Codes Of The First Setup Too. If It Cannot Be Written Into The Record File, Login Does Not Stop; It Is Told Separately On The Screen. Test `admin`: "Tries During A Lock And Wrong Codes Of The First Set-Up...", "Login And A New Password Succeed With A Log That Is Locked..." |
| 16.3.2 | Tries Without Permission Are Recorded | Yes | A Try From Another Site And With A Wrong Mark Is Written As "Request Refused", At Most 20 In An Hour. A Request With A Wrong Name (`Host`) Is Stopped, But Not Written. Test `admin`: "Refused Requests Are Written Down..." |
| 16.3.4 | An Inner Fault Is Recorded | Yes | With A Number; Test `admin`: "...A Failure Inside Gets A Number That Also Stands In The Log..." |
| 16.4.2 | The Record Cannot Be Changed Silently | Yes | Every Line Is Linked To The Previous One; Test `harden`: "A Cut, Replaced Or Deleted Activity Log Is Reported At The Next Login" |
| 16.4.3 | A Copy Of The Record Is In Another Place Too | Partial | On USB, Once A Week, By Your Hand |
| 16.5.1 | No Inner Details Show On A Fault | Yes | Only A Number Shows, Not The Computer's Own English Message And Folder Address; Test `admin`: "What The Computer Itself Reports Never Reaches The Screen..." |

## Parts Not Taken, And Why

| Part | Reason |
|---|---|
| V4 API, V5 Files, V11 The Mathematics Of The Lock, V13 Settings, V14 Data, V15 Structure Of Code | This List Is Only For The Panel's Login, Permission, Checking Of Written Text And Record. The 15 Points Of These Parts Have Not Been Checked Yet |
| V9 And V10 (Login From Another Site, OAuth) | Not Applicable: There Is Nothing Like "Login With Google" |
| V12 (Lock On The Internet) | The Panel Does Not Go On The Internet. The Website's Certificate Is Given By Cloudflare; See It With [SSL Labs](../03-Hosting/03-live-hone-ke-baad.md) |
| V17 (Video Call) | Not Applicable |

## Remaining Work

1. [ ] Matching With A Real List Of 3,000 Common Passwords (6.2.4); Own Rules And Lists Were Increased On 27 December 2026
2. [X] Ending The Old Key At Once On A New Login (7.2.4), Done On 27 December 2026
3. [X] Writing Stopped Tries Into The Record (16.3.2), Done On 27 December 2026
4. [ ] Raising The "Https Only" Steps After The Site Opens (3.4.1), This Is Your Job

The Panel Runs Only On Your Computer, So These Do Not Stop The Site From Opening.

**When To Check Again:** Once A Year, And Whenever The Code Of Login Or Panel Changes. If Reader Login Or Payment Is To Be Added, This List Is Not Enough: Then A Full Check By An Outsider.

---

ASVS: © The OWASP Foundation, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The Points Here Are Written In Own Words, Shortened; This Page Too Is Under The Same Licence. See The Real Words In OWASP's File.
