<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/readme-banner-dark.jpg">
  <img src="docs/images/readme-banner.jpg" alt="Folio. I built the app I do my job in. A Mac app for selling by email. Designed and built by Arthur Danzin. Folio's Home page, with Little Folio, the app's pixel mascot, sitting on its edge.">
</picture>

<p align="center">
  <sub>Folio <!-- latest-version -->1.3<!-- /latest-version -->, released <!-- latest-date -->15 Dec 2026<!-- /latest-date --> · a new version every week · a private build, not for download</sub><br>
  <a href="https://thraur.github.io/folio-releases/"><b>See the live page</b></a> ·
  <a href="#what-it-does">What it does</a> ·
  <a href="https://thraur.github.io/folio-releases/#shipped">Shipping log</a>
</p>

# Folio

**I built the app I do my job in.**

Folio is a Mac app for selling by email. It reads my mail, drafts my replies and finds new companies to write to.
Nothing leaves without my OK. I designed and built it alone, for my own business development work. I started it on
25 Nov 2026, and it has run my outreach every working day since.

Little Folio, the app's pixel mascot, is waiting on [the live page](https://thraur.github.io/folio-releases/). Pick him up.

<table>
  <tr>
    <td align="center" width="25%"><h3>2 people</h3><sub>use it every working day: me and a colleague</sub></td>
    <td align="center" width="25%"><h3>76</h3><sub>releases in 20 days, <!-- since -->26 Nov 2026<!-- /since --> to 15 Dec 2026</sub></td>
    <td align="center" width="25%"><h3><!-- tests -->1,100+<!-- /tests --></h3><sub>automated tests, including a real mail round trip</sub></td>
    <td align="center" width="25%"><h3>219</h3><sub>commits, on 14 of those 20 days</sub></td>
  </tr>
</table>

## What it does

### It reads my mail as it arrives

Newsletters, notifications, bounces and automatic replies are set aside. Every real email is filed into its company
and its deal, with what the person wants in one line. Then it is my call: reply, forward to a colleague, or no email
needed.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/inbox-dark.jpg">
  <img src="docs/images/inbox.jpg" alt="The Inbox: a client's email, what she wants in one line, the deal it was filed in, and the choice to reply, forward or send nothing.">
</picture>

### Nothing leaves without my OK

Folio drafts replies and follow-ups in my voice, from the whole history of the deal, in the reader's own language.
Each one waits in Review. Once I approve it, it goes out at the reader's morning, in their time zone, 30 seconds to
3 minutes apart, never on a fixed beat.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/review-dark.jpg">
  <img src="docs/images/review.jpg" alt="Review: a first email drafted in Spanish for a prospect in Valencia, with Preview in English and Send at their morning.">
</picture>

### One sentence in, checked companies out

I describe the companies I want in one sentence. Folio finds them, opens each website to check it is real, and grades
how well each fits, with a quote from their site as proof. Then it looks for the right people there and checks every
address with its mail server.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/find-top-dark.jpg">
  <img src="docs/images/find-top.jpg" alt="Find leads: new companies from one sentence, each with its website checked.">
</picture>

### Ask it in plain words

"What needs me today?" Folio answers from my mail, deals and companies. It can find, add, change and merge records,
and every change comes with an Undo.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/ask-dark.jpg">
  <img src="docs/images/ask.jpg" alt="Ask Folio answering What needs me today: three people waiting for an answer, then the steps due first.">
</picture>

### Also in Folio

- **Home.** The day in one line, and a globe of my regions, lit where people are at work right now.
- **One file per deal.** Its stage, where it stands and my next move, with lists of companies and people.
- **Meeting recordings.** Heard on the Mac and turned into minutes.
- **Reports.** A KPI chart, and a calendar filled from email.
- **Sharing.** Two Folios, one set of company data, locked with a password. Nobody is written to twice.
- **Test mode first.** A new copy sends every email to my own address until I switch it off.

## A new version every week

76 releases in 20 days, <!-- since -->26 Nov 2026<!-- /since --> to 15 Dec 2026, grouped into versions 1.0 to 1.3. From here,
one new version a week, with fixes in between. Since 1.1, Folio updates itself after the work day, when no email is
leaving. One command builds, checks and releases Folio, then rewrites this page.

<!-- latest -->
**Folio 1.3**, 15 Dec 2026: Little Folio · Who covers what · Ask Folio uses your research on addresses · Versions, and a Beta channel · Updates from a private place · Who made Folio. A new version every week since 26 Nov 2026. [Shipping log](https://thraur.github.io/folio-releases/#shipped)
<!-- /latest -->

## Little Folio

<img src="docs/images/little-folio.jpg" alt="Little Folio flying home with his jetpack, to his spot at the foot of the side panel.">

Folio's mascot: the logo as a small character, drawn from code, pixel by pixel. In the app he sits at the foot of the
side panel. On [the live page](https://thraur.github.io/folio-releases/) you can drag him, throw him and pat him: he
always finds his way home, by parachute, jetpack or a hop.

## For the technical reader

<details>
<summary>Stack, tests, releases and pace</summary>

| | |
| --- | --- |
| **Stack** | Python, React and TypeScript, Swift. |
| **Tests** | <!-- tests -->1,100+<!-- /tests --> automated tests, including the whole demo flow and a real mail round trip. |
| **Releases** | One command builds, checks and releases. Betas run on my Mac first. |
| **Pace** | 219 commits between <!-- since -->26 Nov 2026<!-- /since --> and 15 Dec 2026, on 14 of those 20 days. |
| **Data** | Local first. No Folio server, no account. Mail, companies and deals stay on the Mac. |
| **AI** | Claude, ChatGPT, Gemini, OpenRouter or a model on the Mac. A model per kind of work, a daily budget, a backup. |

</details>

## Not for download. On purpose.

Folio works in real mailboxes every day, so there is no download, and its code and builds are private. Everything on
this page is the real app, shown on a made-up demo company called Lumora. Want to see it run? Ask me on LinkedIn and I
will show it live.

## Designed and built by Arthur Danzin

I built Folio alone, on my own time, in a few weeks, for my own business development work. I decided what it does, how
it looks and the rules it follows. Claude Code, an AI coding assistant, was my pair programmer.

This repository holds Folio's project page, rewritten by Folio's release script at every release.

## More by Arthur

[Folio](https://thraur.github.io/folio-releases/) · [Vigil](https://thraur.github.io/vigil/) ·
[PlumiBot](https://thraur.github.io/plumibot/) · [Jaws website](https://thraur.github.io/jaws-website/) ·
[github.com/THRAUR](https://github.com/THRAUR)
