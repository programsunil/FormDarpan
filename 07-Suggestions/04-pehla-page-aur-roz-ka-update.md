# First Page And Daily Update: Research And Decisions (1 January 2027)

## What Was Seen, And What Not

Opened And Seen At Phone Size (375 Px): SarkariResult, FreeJobAlert, SarkariExam, NCS, myScheme, USAJOBS. At Computer Size: myScheme's Question Page, Britain's Work Hub, Hindi Wikipedia. The Other Points Are From Articles And Search Results. "Lakhs Of Sites" Were Not Seen. Not Yet Tested On Real New Readers.

| Site | What Was Found On The First Screen | What We Learnt |
|---|---|---|
| SarkariResult | A Big Advertisement At The Very Top, Then Running Lines | No Advertisement On The First Screen |
| FreeJobAlert | A "View An Advertisement, Then It Will Open" Box | Never Block The Way |
| SarkariExam | Boxes Of Eight Different Colours | A Colour Should Have Only One Meaning |
| NCS | Warnings, Figures And Chat, All On Top Of Each Other | One Thing At A Time |
| myScheme | One Big Button, Then One Question At A Time | Ask Questions, Do Not Hand Over A List |
| USAJOBS | One Sentence And Two Fields | What To Do Should Show As Soon As The Page Opens |
| Hindi Wikipedia | Clear Hindi, But Very Many Links For A New Person | Keep Fewer Choices |

From Articles: The More The Choices, The Slower The Decision ([Hick's Law](https://lawsofux.com/hicks-law/)); Show New People A Few Necessary Things First, The Rest Later ([NN/G](https://www.nngroup.com/articles/progressive-disclosure/)); For Less Educated People, Their Own Language And An Easy Path ([Microsoft Research India](https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/ToCHI2711_Medhi.pdf)).

## What Changed On The First Page

1. One Sentence At The Top: "Find The Government Job That Suits You".
2. One Question: "Up To Where Have You Studied?" Ten Big Buttons, Each With The Count Of Jobs.
3. "Came For The First Time? Just 3 Steps", And The Meaning Of Notice, Last Date, Admit Card, Answer Key, Walk-In.
4. The Last Date Chart Went Below The List. It Is Useful To One Who Comes Daily, Not To A New Person.

## Admin Panel: Compared With Others

| Point | Panels Like [Decap CMS](https://decapcms.org/docs/editorial-workflows/) | Our Panel |
|---|---|---|
| Where The Material Is | In Files, In Git | Same |
| Draft, Check, Publish | Every Draft A Branch And Pull Request | Draft And Published, With A Check List. This Is What Is Easy For One Person |
| Who Can Change | Through A GitHub Account | Only Your Computer, Password And Phone Code |
| Outside Helper | Sends From Their Own Copy (Fork) | Same ([Guide](../CONTRIBUTING.md)) |
| Automatic Update | A Program At A Fixed Time, Writes Only When Changed ([Git Scraping](https://simonwillison.net/2020/Oct/9/git-scraping/)) | Now Ours Too, After Checks |

We Will **Not** Keep The Panel On The Internet: In Such A Panel, If The Login Is Stolen The Whole Site Can Be Changed.

## Daily Update

- **By Itself, At 9 At Night:** Searching New Notices On 782 District Sites, Making The Site, Checking The Real List, Then GitHub. If Any Check Fails Nothing Goes.
- **On One Sentence Of Yours ("Do Today's Update"):** Claude Adds New Recruitments After Checking Them Against The Notice, Corrects Dates, Builds, Checks And Sends.
- **Never By Itself:** Adding A Recruitment Without Reading The Notice, Adding Rahul's Or Anyone's Change Without Seeing It, Putting The Website On The Internet.
