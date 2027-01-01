# Step 2: Bringing The Site Onto The Internet

Path: **Admin Panel → `live` Folder → Your Private GitHub Place → Cloudflare → The World**

Only Ready Pages Go To GitHub. The Admin Panel, Passwords And Backups Do Not Go Out Of Your Computer.

On This Path The Cost Of Hosting Starts From ₹0. I Have Not Yet Made Any Account And Have Not Made Anything Live.

## Keep These Ready First

- [ ] Domain ([Step 1](01-naam-aur-domain.md))
- [ ] All Windows Updates ([First Security List](../06-Security/01-shuruaati-suraksha.md)). **Do Not Go Ahead Without This.**
- [ ] **Secret Email:** A New Email Only For Logins Of GitHub, Cloudflare And The Domain, Which Will Not Be Printed Anywhere And From Which You Will Not Reply To Anyone. It Is The Key To All Other Accounts, So Before Opening An Account Put A Recovery Phone And Recovery Email In It And **Check Once** ([How](../06-Security/01-shuruaati-suraksha.md))
- [ ] **Letters Email:** A Second New Email For Replying To Readers

## Part A: The Site's Email Address

One Email Will Be Printed On The Site. **Do Not Write** Your Private Email Or The Secret Email Above There. Make `contact@formdarpan.com` In Its Place. It Is Free And Delivers The Letters That Come To Your Own Email.

1. Make An Account On dash.cloudflare.com With The Secret Email (If You Took `.com` From There, The Account Already Exists, Do Not Make A Second). Set Up Two-Step Login And Write The Backup Codes On Paper.
2. If `.com` Was Taken From Cloudflare, It Will Show In The List. If Taken From Elsewhere, First Do **Domains → Onboard A Domain**, Free Plan, And Put The Two Nameservers You Get Into The Domain Company.
3. Press **Compute → Email Service → Email Routing → Onboard Domain** And Choose Your Domain.
4. Give The Letters Email In **Destination Address**. Confirm It By Pressing The Link That Comes To It.
5. **Routing Rules → Create Routing Rule**: `contact` → That Same Email.
6. Send A Letter To `contact@formdarpan.com` From Some Other Email And See That It Arrived.

When You Reply, The Other Person Will See The Destination Email. So **Keep Neither Your Private Email Nor The Secret Email** There, Only The Letters One.

## Part B: Settings And GitHub (Once)

**Settings**

1. In The `02-Website` Folder Double Click **`1-admin-kholen.bat`**.
2. The First Time, A Password Will Be Made And A QR Will Be Linked With The Authenticator App On The Mobile.
3. Fill In **Settings**: Website Address (With `https://`), Your Name, City, And `contact@formdarpan.com` In All Three Email Fields.

**GitHub**

1. Install **Git For Windows** From git-scm.com. It Is Already On This Computer; On A New Computer It Will Have To Be Installed.
2. Make An Account On github.com With The Secret Email. Set Up A Passkey Or Authenticator App In **Settings → Password And Authentication**. Do Not Choose The SMS Method.
3. Press **New Repository**. Name `site-live`, Choose **Private**. Do Not Add A README Or Any Other File.
4. If There Is Already A Folder Named `live` In `02-Website`, Rename It To `live-old` (You Can Delete It After The Site Is Running).
5. Open PowerShell And Run These Three Lines One By One. Write Your GitHub Name In Place Of `YOUR-NAME`. On The First Line A GitHub Login Will Open In The Browser; Complete It Yourself.

```powershell
git clone --no-checkout https://github.com/YOUR-NAME/site-live.git "D:\Research Website\02-Website\live"
```

```powershell
git -C "D:\Research Website\02-Website\live" config user.name "site"
```

```powershell
git -C "D:\Research Website\02-Website\live" config user.email "YOUR-NAME@users.noreply.github.com"
```

If An "Empty Repository" Warning Comes, It Is Fine, This Happens The First Time.

6. First Run `3-sab-test-chalayen.bat` And Let **Everything Is Fine** Be Written At The End. Without This The Program Will Stop You While Sending. Then Open The Admin Page Again. The **Send Live** Button Will Now Show In **Build And Send The Site**. Press It.
7. The First Time, Your Address, Email And The Names Of All Posts Will Show In The "Result" Box Below. Read Every Line. Press **I Have Read Everything, Go On** Only If All Is Correct; If Even One Thing Looks Unknown, **Stop**. The Count Of Checked Sites Outside `.gov.in` (IBPS, LIC, Bihar Board…) Will Also Show; The Full List Is In The Panel And Next To Each Is Written From Where It Was Confirmed.

Open `site-live` On GitHub And Look: `index.html` And The Other Files Should Show There.

## Part C: Cloudflare (Once)

1. Log In To The Same Cloudflare Account That Was Made In Part A.
2. **Workers & Pages → Create Application → Continue To Pages (Or Get Started) → Import An Existing Git Repository → GitHub**
3. If GitHub Asks, Choose **Only Select Repositories** And Give Only `site-live`.
4. After **Begin Setup** Fill These:

| Field | What To Fill |
|---|---|
| Production Branch | `main` |
| Framework Preset | None (Or Leave It As It Is) |
| Build Command | **Leave Empty** |
| Build Output Directory | `/` |

5. Press **Save And Deploy**. In A While You Will Get The Address `some-name.pages.dev`. Open It And Look.

Cloudflare Now Also Advises "Workers" For New Sites. Pages Is Still Running And Our Work Needs Fewer Steps In It, So We Have Chosen It. If It Has To Be Changed Later, This Same `live` Folder Will Work There Too.

### Rehearsal: Before Adding The Real Address

Right Now The Site Is Only On `some-name.pages.dev` And Nobody Knows It. This Is The Cheapest Time To Catch Mistakes.

1. Turn On **Project → Settings → General → Enable Access Policy**. Pages Also Makes A Separate Check Address For Every Site Sent, Like `373f31e2.some-name.pages.dev`. Now Those Will Open Only For You. The Main Address `some-name.pages.dev` Stays Open To Everyone ([Cloudflare's Guide](https://developers.cloudflare.com/pages/configuration/preview-deployments/)).
2. Open The `02-Website` Folder, Write `powershell` In The Address Bar At The Top And Press Enter. In The Window That Opens Run This, Putting Your Name In Place Of `some-name`:

```powershell
node tools/check-live.mjs --base https://some-name.pages.dev
```

   If It Comes Out Fine, "The Trial Address Is Fine" Will Be Written On The Panel's **Today** Page; The Check Of The Real Address Will Be After The Domain Is Connected. Until Then Do Not Press The Panel's **Check Live Site** Button, Even If "Still To Be Done" Is Written: It Looks For The Real Address, Which Is Not Running Yet.

3. Change Some Post, Send Again And Run Step 2 Again (The Check Of The Newly Sent Site Is Counted As Pending), Then Practise [Bringing Back The Old Version](#if-a-mistake-happens-bring-back-the-old-version) Once.
4. **After The Practice Of Going Back, The Old Version Stays On The Site.** So Make A Small Correction In Some Post, Press **Send Live** Again And Two Minutes Later Run Step 2. If You Send Without Changing Anything, "Nothing New Was Sent" Will Be Written And The Old Version Will Stay.
5. Go To Part D Only When All Is Fine In Step 2.

Our Program Itself Writes Every Time That The `pages.dev` Addresses Should Not Come Into Google.

## Part D: Add Your Address

1. The Domain Should Be Showing In Cloudflare (Step 2 Of Part A).
2. Write `formdarpan.com` In **Workers & Pages → Your Project → Custom Domains → Set Up A Custom Domain**. **Do Not Add** The `www` Address Here; In Step 8 Below It Will Be Sent To The Main Address By Itself. Otherwise The Whole Site Will Open At Two Addresses.
3. Turn On **SSL/TLS → Edge Certificates → Always Use HTTPS**.
4. In **Security → Settings** Turn **Email Address Obfuscation** **Off**. Cloudflare Keeps It On By Itself. It Puts Its Own Code Into The Page, Which Can Make Our Email Addresses Look Missing.
5. In **Web Analytics → Manage Site** Choose **Disable**. If Your Site Does Not Show There At All, Counting Is Off, Do Nothing. If You Want Counting, Choose **Enable With JS Snippet Installation**, Copy The Long Number After `token` In The Code Shown And Put It In The Admin's Settings. Do Not Keep The Automatic Option: Then Our Privacy Policy Would Become False.
6. Do Not Turn On Rocket Loader Or Anything Else That Changes The Page's Code. In **Security → Settings** Keep **Bot Fight Mode** **Off** Too: It Keeps A Cookie In The Reader's Phone, And Our Cookie Page Says That We Keep No Cookie.

**Send The Other Two Addresses To Your `.com`, So That Google Does Not See Two Or Three Sites:**

7. The `.in` Name: Add It Too In Cloudflare With **Domains → Onboard A Domain** And Change The Nameservers In Its Company. Then Put Two Lines In Its **DNS**: Type `A`, Name `@`, Address `192.0.2.1`, **Proxied**; And The Same With Name `www`. In `formdarpan.com`'s DNS Too Put Only The `www` Line In The Same Way (`A`, `www`, `192.0.2.1`, **Proxied**).
8. On The First Page Of The Account (Not Inside The Domain) Press **Bulk Redirects → Create Bulk Redirect List**. Choose **Or, Manually Add URL Redirects** And Put Three Lines:

| From | To |
|---|---|
| `www.formdarpan.com` | `https://formdarpan.com` |
| `formdarpan.in` | `https://formdarpan.com` |
| `some-name.pages.dev` | `https://formdarpan.com` |

In All Three Choose **301**, Open **Edit Parameters** And Tick All Four: Preserve Query String, Include Subdomains, Subpath Matching, Preserve Path Suffix. Without These Only The Home Page Goes On. At The End Press **Continue To Redirect Rules**, Choose That Same List And **Save And Deploy**. If You Do Not Do This, The List Does Not Work.

If The Things In 4, 5 And 6 Are Not Turned Off, "Check Live Site" Will Say That The Page Is Different From Our File.

**Check Addresses** Were Already Closed In Step 1 Of The Rehearsal. Even If That Step Was Missed, They Only Show What Is On The Site, Nothing Hidden.

## Part E: Check

1. Press **Check Live Site** In The Admin (Or Run `4-live-site-janchen.bat`). "Fine" Should Come. This Check Looks In Four Ways (Computer, Mobile, A Reader Coming From Google, Google Itself), Because Hackers Often Show The Trouble To Only One Of Them.
2. Open The Site On A Mobile With Jio Or Airtel Data.
3. Open `https://formdarpan.com/cdn-cgi/trace`. It Is Good To See An Indian City Like BOM, DEL, MAA, HYD After `colo=`.

4. Open `https://www.formdarpan.com/result/`. The Address Should Change To `https://formdarpan.com/result/`. If Not, Look At Step 8 Again.

After This Complete [Email Security And Monitoring](05-email-dns-aur-nigrani.md).

## If A Mistake Happens, Bring Back The Old Version

In **Workers & Pages → Project → Deployments** Press The **Three Dots (…)** At The End Of The Old Correct Line → **Rollback To This Deployment** → Confirm. The Old Site Will Come In A Few Seconds. Then Fix The Mistake On The Computer And Send Again.

**Until You Send Again, "Check The Live Site" Will Report A Problem.** This Is Not A Hack: The Site Has The Old Version And The Computer Remembers The New One. After Sending The Correction The Check Should Come Fine Again.

Cloudflare Deletes Versions Older Than 30 Days, But Keeps The Newest 100 Versions And The One Now Running ([Cloudflare's Guide](https://developers.cloudflare.com/pages/configuration/rollbacks/), Seen On 27 December 2026).
