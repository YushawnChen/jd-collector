<div align="center">

# JD Collector

### Collect the jobs you want. Let AI tell you how to get them.

Save job posts in one click, then hand them all to ChatGPT, Claude or Codex. It tells you what your dream jobs have in common, what you're still missing, and how to close the gap.

Free · No sign-up · Your jobs stay on your computer

**[▶ Try it now](https://yushawnchen.github.io/jd-collector/)** · [中文说明](README.zh-CN.md)

[![GitHub stars](https://img.shields.io/github/stars/YushawnChen/jd-collector?style=flat)](https://github.com/YushawnChen/jd-collector/stargazers)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![Time saved vs copy-paste: 92%](https://img.shields.io/badge/time%20saved%20vs%20copy--paste-92%25-brightgreen)](#why-it-matters)

<img src="docs/images/demo.gif" alt="Click Grab JD on a job post, go back, press Cmd+V: the job is saved in your list" width="100%">

</div>

**In short:** one job post tells you little. Twenty job posts you like tell you exactly what the market wants from you. JD Collector gets those twenty posts into one clean file, so AI can read them all at once and turn them into a plan.

```text
 Collect          Export           Ask AI                   Get a plan
 ───────          ──────           ──────                   ──────────
 1 click per  →   1 file with  →   "What do these jobs  →   what they all ask for,
 job post         every job        want, and what am        what you're missing,
                                   I missing?"              what to learn first
```

## Why it matters

The best way to see what your dream job needs is to read many job posts side by side. AI is great at that: give it 20 posts and it finds the skills they all ask for, merges the ones that mean the same thing, and compares them with your CV.

The hard part is getting those posts to the AI. By hand, each one takes about 1 minute: select, copy, paste into a doc, fix the layout, add the link. Most people give up after five.

JD Collector makes that step almost free:

|  | By hand | With JD Collector |
| --- | --- | --- |
| Time per job | about 1 minute | **about 5 seconds** |
| 30 jobs | about 30 minutes | **under 3 minutes** |
| Ready for AI | a messy doc you tidy up first | **one clean file, all jobs, all details** |

So you collect more jobs, and the AI's answer is built on more of the market, not just the few you had time to copy.

<sub>We timed saving a real job by hand: about 1 minute. Long or messy pages take longer.</sub>

## How to collect

| 1. Add the button | 2. Click it on a job post | 3. Paste it back |
| --- | --- | --- |
| Drag **Grab JD** to your bookmarks bar. You do this once. | On LinkedIn or any job page, click **Grab JD**. | Back in JD Collector, press ⌘V (Ctrl+V on Windows). |

Setup takes 30 seconds. The page shows you each step.

<img src="docs/images/job-list.png" alt="Your saved jobs in one list, with job type, languages, your star rating and where each job came from" width="100%">

## Turn your jobs into a plan

Click **Export → JSON file**. Send the file to ChatGPT, Claude, Codex or any AI, with one of these messages.

**What do my dream jobs ask for?**

```text
These are job posts I like. Read all of them and list what they ask for.
Merge requirements that mean the same thing (e.g. "SQL" and "querying databases").
Sort them by how many jobs ask for each one, and mark which are must-haves and which are nice-to-haves.
```

**What am I missing?**

```text
Here is my CV: <paste your CV or a short summary>.
Compare it with the requirements in these jobs. What do I already have, what am I missing,
and which 3 gaps matter most because they appear in the most jobs?
```

**How do I get there?**

```text
Make me a 3-month plan to close those gaps: what to learn, one small project that proves each skill,
and how to describe it on my CV. Then tell me which 3 jobs to apply to first, and why.
```

What you get back looks like this (an example):

| Requirement | Asked for in | You |
| --- | --- | --- |
| SQL | 17 of 20 jobs | ✅ have it |
| Python for data analysis | 14 of 20 | ⚠️ basic, practise more |
| A/B testing | 11 of 20 | ❌ missing: do a small project |
| Fluent English | 20 of 20 | ✅ have it |

## What you can do with it

- **Save the whole post:** title, company, place, salary, deadline and the full text.
- **Use it where you search:** LinkedIn, Indeed, Pracuj.pl, Just Join IT, Feishu Recruiting, Moka and most company job pages. Job posts in Chinese work too.
- **Pick the right jobs:** give stars, write notes, search, and hide jobs that need a language you don't speak.
- **Avoid doubles:** it tells you when you save the same job twice.
- **Take it anywhere:** export to Excel, or to a file for AI.
- **In English or Chinese,** on a computer or a phone.

## Is my data safe?

Yes.

- **Your jobs stay on your computer.** No server, no account, no tracking. The file only goes to an AI when you choose to send it.
- **The page can't go online.** It's locked so it can't send anything anywhere, even by mistake.
- **The button only reads.** It reads the job page you're on and copies the job. [Its code](src/bookmarklet/grab.js) is one short file.

In Chrome or Edge you can also pick a folder, and every change is saved there too, with a backup each day.

## Questions

**Is it free?**
Yes. It's open source (MIT).

**Which AI should I use?**
Any that can read a file: ChatGPT, Claude, Codex, Gemini, Kimi. If yours can't take files, open the JSON file and paste its text instead.

**Which browsers work?**
Chrome, Edge, Brave, Arc and Safari on a computer. Saving to a folder needs Chrome or Edge.

**It doesn't work on a job site.**
Select the job text first, then click **Grab JD**. Then please [tell us which site](https://github.com/YushawnChen/jd-collector/issues/new?template=site-not-working.yml), so we can fix it.

**Can I use it offline?**
Yes. Download [`docs/index.html`](docs/index.html) and open it.

## Help make it better

The best help is **making it work on more job sites**. Each site is a few lines in [`src/bookmarklet/grab.js`](src/bookmarklet/grab.js). Send us a link that doesn't work, or a pull request. Translations live in [`src/lib/i18n.tsx`](src/lib/i18n.tsx).

```bash
npm install
npm run dev      # try your changes at http://localhost:5173
npm test         # checks the rules and runs Grab JD on saved job pages (tests/fixtures)
npm run build    # makes the one-file site in docs/index.html
```

Adding a site? Save a cleaned-up copy of one of its job pages in `tests/fixtures/` and add a test next to the others.

## In one line

JD Collector is the first step of your AI job search: it gets the jobs you want into one file, so AI can tell you what they need and how to get there.

If it helped you, **give it a ⭐**. It helps other job seekers find it.

[![Star History Chart](https://api.star-history.com/svg?repos=YushawnChen/jd-collector&type=Date)](https://star-history.com/#YushawnChen/jd-collector&Date)

---

MIT © 2026 Yushawn. JD Collector is an independent tool. It is not connected to LinkedIn, Indeed or any job site.
