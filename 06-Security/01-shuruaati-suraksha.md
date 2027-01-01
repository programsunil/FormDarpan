# Security: Before Starting The Site

The Website Has No Admin Page, Login Or Database At All. So For A Hacker Two Real Paths Remain: **Your Computer** And **Your Accounts** (Email, Domain, GitHub, Cloudflare). This List Is For These Two.

No Site Is 100% Hack-Proof. Our Target Is That An Attack Is Very Hard, The Damage Is Small And A Clean Site Comes Back Quickly.

## 1. This Computer (Most Important)

On 26 December 2026 The Check Found That This Is Windows 10 Home And **Security Updates After May 2026 Are Not Installed** On It. The Normal Support Of Windows 10 Has Also Ended In October 2025. I Have Not Changed Anything In It.

- [X] Open **Settings → Update & Security → Windows Update** And Install All Updates. (27 December 2026: The December Update Was Installed, The Button That Blocks Unwanted Apps Is On Too. Look Every Month From Now.)
- [ ] If The Computer Qualifies, Take Windows 11. Otherwise Register For **Extended Security Updates (ESU)** That Shows There. It Runs Till 12 October 2027. The Registration Link Shows Only When The New Windows Updates Are Installed And You Are In An Administrator Account; Login With A Microsoft Account Will Also Be Asked ([Microsoft's Page](https://www.microsoft.com/en-in/windows/extended-security-updates)). This Computer Does Not Seem To Be In ESU Yet, And This Is The Most Likely Reason For Updates Stopping.
- [ ] Cost Of ESU: If The Computer's Settings Sync To A Microsoft Account There Is No Separate Money. Otherwise 1,000 Rewards Points Or 30 Dollars Once Plus Tax.
- [ ] **Do This Job Before Making The Admin Password And Before Opening Any Account.**
- [ ] **Lock On The Disk (Device Encryption):** If The Computer Is Stolen, Nobody Can Read The Disk Without The Password. Write `Device encryption` In Windows Search. If It Does Not Show, First See That You Are In An Administrator Account. If It Does Not Show There Either, This Computer Does Not Have This Facility, Go Ahead. If It Shows, Do It In This Order:
  1. First Make The [Full Copy](04-backup-aur-wapsi.md) On USB.
  2. Turn It On. Its **Recovery Key** Goes Into Your Microsoft Account. Look At It There And Write It On Paper.
  3. If The Key Is Lost And Windows Asks For It, Even You Will Not Be Able To Open The Disk. So Do Not Turn It On Without The Paper ([Microsoft's Guide](https://support.microsoft.com/en-us/windows/security/encryption/device-encryption-in-windows)).
- [ ] Make A Separate Windows User For The Website Work (Standard, Not Administrator). Our Programs Run In That User Too. There, Run `3-sab-test-chalayen.bat` Once The First Time And See That **Everything Is Fine** Comes.
- [ ] In That User Never Crack Software, Game Mods, Unknown EXE Files And Useless Browser Extensions.
- [ ] The Screen Should Lock By Itself In 5 Minutes.
- [ ] Do Not Save Passwords In The Browser. Keep A Password Manager (Like Bitwarden) And A Different Password Everywhere.

## 2. Accounts, In This Order

| Account | What To Do |
|---|---|
| **Email** | A New Email Only For This Work, Not Printed On The Site. Set Up A Passkey |
| **Domain Company** | Two-Step Login, Auto-Renew, And Ask For All Three Locks: transfer/update/delete |
| **Cloudflare** | Authenticator App, And If Possible A **Security Key** (Windows Hello Or The Phone's Fingerprint). Both Are In **My Profile → Authentication**. Backup Codes On Paper |
| **GitHub** | Passkey. Repository **Private** |
| **Google (AdSense, Search Console)** | The Same Secure Email |
| **Telegram / WhatsApp Channel** | Two-Step PIN And One Trusted Second Admin |

- [ ] **Check The Secret Email's Way Back.** Put A Recovery Phone And Recovery Email In It. Then Press "Forgot Password" On Another Phone And See That The Code Really Comes. Once The Code Comes, Stop There And Come Back. Write The Date Of The Check In The [List Of Accounts](../00-Yojana/03-khaton-ki-suchi.md).
- [ ] **Add The Secret Email To Your Phone And Keep Its Notifications On.** Warnings Of Domain, Certificate And Unknown Login Come There; If Not Seen They Are Of No Use. In The Phone Settings Make Sure The Inside Of A Letter Does Not Show On The Lock Screen.
- [ ] Do Not Choose The SMS Code, It Breaks With SIM Theft. Take A Passkey Or Authenticator App.
- [ ] Write The Backup Codes Of Every Account On Paper And Keep Them In Two Different Places At Home. Do Not Take A Photo.

## 3. Lock On The Folder (Once)

The Check Found That **Every Windows Account** Of This Computer Can Change The Files Of `D:\Research Website`. Apart From You Two More Accounts Are Active Here: `CodexSandboxOffline` And `CodexSandboxOnline` (They Seem To Be Of The Codex App). The Command Below Limits The Folder To Your Account, Windows And Administrators Only.

**If You Have Made The Separate Windows User Above**, Run The Command At The End Of This Part, Not This One. Otherwise The New User Will Not Be Able To Open This Folder At All.

**This Lock Was Put On 27 December 2026.** Running It Again Is Needed Only When You Put The Folder In A New Place.

- [X] Open PowerShell In Your Present (Administrator) Account And Run This:

```powershell
icacls "D:\Research Website" /inheritance:r /grant:r "${env:USERNAME}:(OI)(CI)F" "*S-1-5-18:(OI)(CI)F" "*S-1-5-32-544:(OI)(CI)F"
```

**Effect:** After This The Codex App Will Not Be Able To Work In This Folder In Its Safe (Sandbox) Way. If You Want Codex To Work Here, Do Not Run It, Or Later Run This To Make It As Before:

```powershell
icacls "D:\Research Website" /reset
```

**With A Separate User:** Write That Account's Name In Place Of `NEW-USER`. If The Name Is Wrong The Command Stops Without Changing Anything.

```powershell
icacls "D:\Research Website" /inheritance:r /grant:r "${env:USERNAME}:(OI)(CI)F" "*S-1-5-18:(OI)(CI)F" "*S-1-5-32-544:(OI)(CI)F" "NEW-USER:(OI)(CI)M"
```

## 4. Admin Panel

- [ ] Keep The Password Long. Joining Four Or Five Unrelated Words Is A Good Way.
- [ ] Write On Paper The Recovery Codes You Get The First Time.
- [ ] As Soon As The Work Ends, Log Out And Close The Black Window.
- [ ] Always Open The Panel With `1-admin-kholen.bat`. Its Address Is Like `http://panel-….localhost:4700`, Which Is Only Of Your Computer And Stays The Same Every Time.
- [ ] If A Page Like The Admin Shows At **Another Address** (Like Only `127.0.0.1:4700`), Do Not Put In The Password. It Can Be A Fake Page.
- [ ] If "Panel Did Not Open" Is Written In The Black Window And No Other Panel Window Is Open, Restart The Computer.
- [ ] Do Not Tell This Address To Anyone And **Never Open It** To The Internet Through Any "Tunnel" App.
- [ ] If The Panel Asks Something While Sending (New Site, Changed Setting, Changed Program), Press "I Have Read Everything, Go On" Only After Reading, Otherwise "Stop". A Change You Did Not Make Is The First Sign Of An Attack.

## 5. After The Site Is Live

- [ ] DNSSEC And Certificate Transparency Monitoring On In Cloudflare
- [ ] Cloudflare's Six Notifications And The Site-Down Alarm ([Method](../03-Hosting/03-live-hone-ke-baad.md))
- [ ] Print And Keep The [If Hacked](03-hack-ho-jaye-to.md) Paper
- [ ] Bring The [Backup](04-backup-aur-wapsi.md) Back Once And See

## Never Do

- Giving Anyone A Password, OTP Or "Remote Access" (AnyDesk, TeamViewer), Even If They Say They Are From Google, AdSense Or Cloudflare
- WordPress, Free Stolen Themes, popup/redirect Advertisements
- Clicking Or Getting Others To Click Your Own Advertisements
- Pasting Any `<script>` Into The Site At Someone's Word

Full Research And Sources: [Report 06](../01-Research/06-security-research.md). The Panel Has Been Checked Against Security Rules Accepted All Over The World: [That List](05-asvs.md)
