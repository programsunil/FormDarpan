# Backup And Bringing The Site Back

## Where Copies Are Kept

| | What Is Kept | When It Is Made | What It Is For |
|---|---|---|---|
| **1. On This Computer** `02-Website\data\backups` | Posts, Recruitment List, Policy Pages, Settings, List Of Checked Sites And List Of Sites That Say To Ask Before Linking | On The Day The Panel Is Opened, By Itself. Also Before Big Changes | Something Changed Or Erased By Mistake |
| **2. Full Copy On USB** | All Of The Above, And With It **The Full Code, All Guides, Their Old Versions**, The Work Record And The Tools And Proof Of Finding Recruitments (`08-Khoj`) | **Once A Week**, You Make It | Computer Failed, Stolen Or Virus |
| 3. On GitHub | Only Ready Pages | Every Time On Sending Live | The Site Keeps Running, But The Original Form Of Posts Does Not Come Back From This |

**C: And D: Are One Disk.** This Computer Has Only One Disk And These Are Its Two Parts. If The Disk Fails Both Will Go Together. So A Copy Kept On C: **Does Not** Count As A Second Copy. Until A Full Copy Is Made On USB, Everything Is In One Place.

**How Much Can Be Lost:** In A Mistake Or Hack At Most 1 Day's Work. If The Disk Goes, All Work After The Last USB Copy, That Is 7 Days If Made Once A Week.

## Full Copy On USB (Once A Week, 5 Minutes)

**First Time:**

1. [ ] Make A Folder Named `backup` On The USB.
2. [ ] Nothing Else To Make. The Copy Stays Locked, And The Program That Opens It Is Put **By Itself** In The Same Place In A Folder Named `kholne-wala`. Do Not Erase That Folder.
3. [ ] Write The Address Of That Folder In The Admin's **Settings → Second Backup Place**, Like `E:\backup`.

4. [ ] **Print This Whole Page Once** And Keep It At Home With The Password Paper. This Is What Will Help On A New Computer, Because Then This Guide Will Be Inside The Locked Copy. If You Do Not Want To Write The Long PowerShell Line Of The Printed Page By Hand, Take Its Picture With The Phone And Send It To Me; I Will Write It.

**Every Week:**

1. [ ] Plug In The USB And Double Click **`8-poori-copy-USB.bat`**.
2. [ ] If It Asks For A Folder, Just Press Enter (The Folder In The Settings Will Be Used), Or Write `E:\backup`.
3. [ ] Write The Password Twice. Nothing Shows While Writing, This Is Fine. **Keep The Same Password Every Week** And Write It On Paper And Keep It At Home, Not With The USB. **If The Password Is Forgotten Nobody Can Open This Copy.** On That Same Paper Also Write The **Fingerprint** (20 Characters) That Shows At The End; It Changes When The Program Changes, Then Write The New One. If "This Password Can Be Guessed Easily" Is Written (The Rule Is Strict Now), Choose A New Password, Write It On The Paper **With The Date** And Do Not Strike Out The Old One: Old Copies Will Open Only With The Old One.
4. [ ] Take The USB Out Only When **"The Copy Is Made, And It Was Read Again To Check It"** Is Written. If A "Please Note" Line Comes, Show It To Me. If "Time For A New Copy On The USB Stick" Is Written On The Panel's **Today** Page, Press **I Have Made The Copy** There Before Taking The USB Out.
5. [ ] **Take The USB Out.** A Virus Can Lock A Plugged-In USB Too.

If "Node.js On This Computer Is Old" Is Written, Install The New LTS Version From nodejs.org And Run Again; Posts And Old Copies Are Safe.

The Last 8 Copies Are Kept, Older Ones Are Removed By Themselves. This Copy Does **Not** Have The Panel Login, Phone Code And Telegram Token, On Purpose. They Will Be Made New On A New Computer.

**What Comes From `08-Khoj`:** Programs And Written Files (`.md`, `.json`, `.txt`). Saved PDFs And Pictures Do Not Come, They Are Big And Can Be Got Again From The Government Site. Things Behind A Link To Some Other Folder Kept In That Folder Also Do Not Come; If So It Is Written In "Please Note".

**What Does Not Come In This Copy:** Removed Posts (`data\trash`), Old Versions Of Posts (`data\history`) And Your Own Files, Like The Earning And Expense Diary. Copy The Diary To The USB Separately Once A Month.

## Removing, Hiding, Bringing Back

| Job | To The Reader | Where It Goes | How Long It Stays | How Back |
|---|---|---|---|---|
| Recruitment **Hidden** | Does Not Show | Stays In The List Itself | Until You Remove It | **Show** In The Recruitment List |
| Recruitment's **Last Date Passed** | Removed By Itself | Stays In The List Itself | Until You Remove It | If The Date Was Extended, Put The New Date |
| Recruitment **Removed** | Does Not Show | **Deleted** Page | Never Erased By Itself | **Deleted → Bring Back** |
| Recruitment **Cancelled** (Post) | The Page Stays, "Recruitment Cancelled" Is Written On Top | In The Post Itself | Always | Remove The Mark From The Post |
| Post Made A **Draft** | Removed At The Next Live Send | In The List Of Posts | Always | **Publish** |
| Post **Removed** | Removed At The Next Live Send | **Deleted** Page | Never Erased By Itself | **Deleted → Bring Back** |

If More Than A Day Has Passed Since Removal, The Post Returns As A **Draft**, Because Its Date May Have Become Old Meanwhile. Check Against The Notice And **Publish**. If Another Post Of The Same Address Has Been Made, "A Post With The Same Address Exists" Will Be Written And The Old One Will Not Come Back.

Removing A Published Post Breaks Its Address In Google; The Panel Reminds Of This Before Removing. If The Recruitment Was Cancelled Or Closed, Do Not Remove It, Mark It.

## One Post Changed By Mistake

Open The Post In The Admin, Press **More Actions** On The Right, Choose The Correct One From **Old Versions**, Then Press **Publish Changes**.

## If The Whole Site Has To Be Brought Back

1. Close The Window Of The Admin Panel.
2. Double Click **`5-backup-wapas-layen.bat`**.
3. Copy The Name Of A File From The List And Paste It.
4. First That Backup Opens In A Separate Folder, The Real Site Does Not Change. Look There.
5. If It Looks Right, Write `LAGAO`. What Was There Before Also Stays Saved In `data\before-restore-…`.
6. The Next Time You Send Live It Will Ask That Many Posts Have Changed From Outside The Panel. It Is Fine To See This After Bringing A Backup; Look At The Posts And Go Ahead.

## If You Have To Take A New Computer

1. Install The LTS Version Of Node.js From nodejs.org And Git For Windows From git-scm.com.
2. Plug In The USB. See The Name Of The Newest `formdarpan-….copy` File In The `backup` Folder.
3. **First Check That The Opening Program On The USB Is Genuine** (From The Printed Copy Of This Page; See Below). It Is Kept Without A Lock; If Someone Has Changed It, It Can Steal Your Password. In PowerShell Go To The USB's `backup` Folder:

```powershell
Set-Location "E:\backup"
```

Then Copy And Run This Whole Line:

```powershell
$r=(Resolve-Path 'kholne-wala').Path; $l=[string[]](Get-ChildItem "$r\admin","$r\src","$r\tools" -Recurse -File -Force | ForEach-Object { $_.FullName.Substring($r.Length+1).Replace('\','/') }); [Array]::Sort($l,[StringComparer]::Ordinal); $x=($l | ForEach-Object { (Get-FileHash -LiteralPath "$r\$_" -Algorithm SHA256).Hash.ToLower()+'  '+$_ }) -join "`n"; $h=-join([Security.Cryptography.SHA256]::Create().ComputeHash([Text.Encoding]::UTF8.GetBytes($x)) | ForEach-Object { $_.ToString('x2') }); $h.Substring(0,20) -replace '(.{4})(?=.)','$1-'
```

   The 20 Characters That Come Should Match The **Identity** Written On The Paper. If They Do Not Match, Do Not Write The Password; Take Another Copy Or Show Me.

   If They Match, Run This (Write Your USB's Letter In Place Of `E:` And The Date Of Your Own File):

```powershell
node "E:\backup\kholne-wala\tools\full-copy.mjs" --open "E:\backup\formdarpan-2026-12-27.copy" "D:\restore"
```

4. Write The Password. Four Files Will Come In `D:\restore` (Five If The Site Was Ever Sent Online) And A Folder Named `08-Khoj`. Among Them `PADHEN.txt` Has These Same Steps Written.
5. Now Bring Back The Code:

```powershell
git clone "D:\restore\code.bundle" "D:\Research Website"
```

6. Put The `backup-….json` File Of `D:\restore` Into `D:\Research Website\02-Website\data\backups` And **Note Down Its Name**. If The `data` Or `backups` Folder Does Not Exist, Make It. Put `audit.jsonl`, And `releases.jsonl` Too If It Exists, Into `02-Website\data`. Put Everything Inside `D:\restore\08-Khoj` Into `D:\Research Website\08-Khoj`; If It Asks "Replace?", Say Yes.
7. Run `5-backup-wapas-layen.bat`, Copy **That Same Name** From The List, Paste It And Write `LAGAO` When Asked. (If You Open The Panel First It Will Make Its Own New Backup And That Will Show At The Top.)
   Then Run This Once, So That A Program Without Tests Cannot Be Saved:

```powershell
git -C "D:\Research Website" config core.hooksPath 02-Website/tools/git-hooks
```

8. Run `3-sab-test-chalayen.bat`. At The End `all is fine` And The Count Of Passed Tests Should Come.
9. Run `1-admin-kholen.bat` And Make A New Login. The Telegram Token Will Have To Be Put In Again.
10. Repeat Steps 4 To 7 Of The **GitHub** Part Of Part B Of The [03-Hosting Guide](../03-Hosting/02-site-live-karne-ke-kadam.md). The Old Site Is Kept On GitHub; The New Machine Will Go On From There.

If You Are Taking A New Computer After A Hack, Choose The Copy From **Before The Attack**, Not The Newest.

## Forgot The Password Or Lost The Phone

- If The Phone Is Lost, Put The Paper **Recovery Code** In Place Of The 6 Digits. Every Code Works Only Once.
- **As Soon As You Get A New Phone** Connect It: Close The Panel's Black Window, Run `6-password-bhool-gaye.bat` And Write `RESET`, Then Make A New Password And New QR With `1-admin-kholen.bat`. The Telegram Token Will Have To Be Put In Again.
- Do The Same If You Forgot The Password. **First Close The Panel's Black Window**, Otherwise The Old Login Comes Back. Posts Stay Safe.
- This Is The Panel's Password. The USB Copy's Password Is Different And It Does Not Come Back By Any Way.
