# How Work With Many Agents Happens

Your "Multi-Agent Setup Guide" (Checked New Version 2026.12.1, 27 December 2026) Has Been Added To This Project In This Form. **You Do Not Have To Install Or Copy-Paste Anything.**

## What You Have To Write

Write One Of These In The Chat. The First Five Will Work Even If You Say Them In Plain Everyday Words. **The Sending Command Must Be Written Exactly Like This: `/live-bhejo`**, So That Nothing Goes By Mistake.

| Write | When | What Will Happen |
|---|---|---|
| `/kaam-shuru` | You Need New Work. You Can Also Write Your Own Point After It | It Will Read The Status, Choose The Next Work, Split It And Start |
| `/batch-jaanch` | One Piece Of Work Is Complete | It Will Check Itself Instead Of Trusting The Report, Then Add It |
| `/aaj-ka-update` | Daily, Or Write "Do Today's Update" | It Will Add New Recruitments After Checking Them Against The Notice, Make The Site, Check It And Send To GitHub |
| `/site-sudhar` | Pages Have To Be Improved Or A New Feature Is Needed | It Will Learn By Using Other Sites (No Copying), Build, Check And Send To GitHub |
| `/community-post` | The Jobs Of The Day Or Of The Next Week Have To Go To All Channels | It Will Make Text And Picture, Put Them On Every Channel And Read Them Back |
| `/phir-shuru` | It Stopped In Between Or You Opened A New Session | It Will Go On From Where The Work Is Proven |
| `/antim-jaanch` | Before Opening The Site | Separate Check Of Every Part Of The Master Prompt |
| `/live-taiyari` | Preparing To Send Online | It Will Get Everything Ready And **Stop**, It Will Not Send |
| `/live-bhejo` | When You Have Decided Firmly To Send | It Will Send The Ready And Checked Site. **Only You Can Run It** |

## Who Does What

One Head Splits The Work. Not More Than Three Or Four Agents At A Time, Because Every Agent Spends From Your Limit.

| Agent | Work |
|---|---|
| `product-research` | Research, Writing New Needs |
| `ui-accessibility` | What The Reader Sees, Easy On The Phone And For Everyone |
| `panel-engineer` | Admin Panel |
| `data-engineer` | Records Of Posts And Recruitments |
| `security-reviewer` | Checks With The Eyes Of An Attacker. Changes Nothing Itself |
| `seo-content` | Showing In Google, Checking Against The Notice |
| `qa-tester` | Trying By Running, Writing Tests |
| `release-engineer` | Preparing To Send, Backup And Return |
| `growth-money` | Readers, Plan Of Earning And Spending |
| `independent-reviewer` | Last Check. Changes Nothing Itself |

## What Will Not Happen Without Asking You

- Sending Anything To The Internet. On The Known Sending Commands The Program Itself Stops And Asks.
- Putting In Any Outside Package, Spending Money, Touching The Domain Or Accounts, Sending A Message To Anyone.
- Publishing A Post Or Erasing Data.

These Blocks Are For Catching Mistakes, They Are Not A Solid Wall. They Work Only When The Session Is Opened In The `D:\Research Website` Folder, Not In `02-Website`. **When Asked, Do Not Press Yes Without Reading, And Never Choose The "Bypass Permissions" Way.**

## What To Ask While Work Is Going On

You Can Write Any Of These Sentences Exactly As They Are:

- "Which Agents Are Working And On What?"
- "What Is Completed, And What Is Its Proof?"
- "Which Work Is Stuck, And For What Reason?"
- "What All Was Added And Which Tests Really Ran?"
- "For Now Only Show The Plan, Change Nothing."

## If Something Gets Stuck

| What You Saw | What To Do |
|---|---|
| Work Stopped In Between, The App Closed Or The Limit Ran Out | Write `/phir-shuru` Later. Work That Is Completed And Saved Will Not Be Done Again; The Unfinished Part May Have To Be Done Again |
| The Agent Said "Done", But You Do Not Trust It | Write `/batch-jaanch` |
| Agents Do Not Seem To Be Working | Write: "Split The Work Among Helper Agents". For Small Work One Agent Is Enough, This Is Not A Fault |
| A Password, OTP Or Card Number Was Asked For | **Never Give It In The Chat.** Do The Login Yourself On The Website |
| You Were Told The Site's Address "Is Live" | Open It Yourself On A Mobile And See |

## Comparison With Your Guide

Only A Number = STEP Of The Guide, "Stage" = PHASE Of The Guide. The "Rules" Page Is In English, It Is For The Agents.

| Step Of The Guide | Here |
|---|---|
| 1 To 3: Install And Login | Not Needed In This App. Git And Node.js Are Installed |
| 4, 7: Folder, Git, First Commit | Was Already There |
| 5: Master Prompt | In [docs/MASTER_PROMPT.md](../docs/MASTER_PROMPT.md), Word For Word |
| 6: CLAUDE.md | [Made](../CLAUDE.md), According To This Project |
| 8: Agent Team On | On In `.claude/settings.json` |
| 9: First Command | `/kaam-shuru` |
| Stage 4: Ten Roles | Ten Files In `.claude/agents/` |
| 10 (Stage 5): Batch, Its Check And Test On The Computer | `/batch-jaanch` And [Rules](../docs/AGENT_WORKFLOW.md), With The Real Commands Of This Project |
| 11, 12 (Stage 6): Separate Working Copies, Joining Branches, Monitoring | In The [Rules](../docs/AGENT_WORKFLOW.md). The Status Of Work Shows In This App Itself |
| 13: Starting Again | `/phir-shuru` |
| 14: Final Check | `/antim-jaanch` |
| 15: Hosting, GitHub And Vercel Commands | Changed, See Below. Our Steps And The Way Of Going Back Are [Here](../03-Hosting/02-site-live-karne-ke-kadam.md) |
| 16, 17: Preparing And Sending | `/live-taiyari`, `/live-bhejo` |
| Stage 10: Cost And Security | "What Will Not Happen Without Asking You" Above And The Blocking Rules Of `.claude/settings.json` |
| Last Part: Solving Troubles | "If Something Gets Stuck" Above |

### Six Things Are Different From The Guide

1. **No Vercel, Supabase Or Database.** In The Guide These Are Only Examples. Our Site Runs From Ready Pages, So There Is Neither The Risk Of Database Theft Nor Rent. The Fixed Hosting Is Cloudflare Pages. The Reason For Not Keeping A Database Is In The [Plan](01-kya-bana-rahe-hain.md), And Of Choosing The Hosting In The [Research](../01-Research/07-technology-aur-hosting.md).
2. **No Separate Staging Site.** The Site Is Viewed On This Computer Itself And Every File Is Checked Before Sending. The Real Behaviour Of The Hosting Will Show Only After Sending For The First Time.
3. **The "Agent Team" Does Not Run In This App.** It Is Still Experimental And Is Made Only In The Terminal Claude Code. Here The Same Ten Agents Work As Helpers Of The Head.
4. **Tests Do Not Run By Themselves On GitHub (There Is No CI).** Before Sending, Claude Or You Run The Tests On This Computer.
5. **The Site's Code Is Not On GitHub,** Only Ready Pages Will Go There. The Code Is On This Computer, So Be Sure To Make The Weekly USB Copy ([How](../06-Security/04-backup-aur-wapsi.md)).
6. **Notification Of The Site Being Down** Will Be Added To The Phone After Sending For The First Time ([Steps](../03-Hosting/03-live-hone-ke-baad.md)).
