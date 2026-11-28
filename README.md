<div align="center">

# JD Collector

### Save job posts in one click. Compare them later, or let AI pick the best ones.

Free · Nothing to install · No sign-up · Your jobs stay on your computer

**[▶ Try it now](https://yushawnchen.github.io/jd-collector/)** · [中文说明](README.zh-CN.md)

[![GitHub stars](https://img.shields.io/github/stars/YushawnChen/jd-collector?style=flat)](https://github.com/YushawnChen/jd-collector/stargazers)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![Time saved vs copy-paste: 92%](https://img.shields.io/badge/time%20saved%20vs%20copy--paste-92%25-brightgreen)](#before-and-after)
![Data sent anywhere: none](https://img.shields.io/badge/data%20sent%20anywhere-none-brightgreen)

<img src="docs/images/demo.gif" alt="Click Grab JD on a job post, go back, press Cmd+V: the job is saved in your list" width="100%">

</div>

## Why

Looking for a job means too many open tabs, copying jobs into a spreadsheet by hand, and posts that disappear before you get to apply.

JD Collector saves the whole job post into one list on your computer. Then you can rate them, compare them, or send them all to AI at once.

## Before and after

Saving one job by hand usually goes like this: select the text from top to bottom, copy it, switch to a doc, paste it, then add the link. Every single time.

|  | By hand | With JD Collector |
| --- | --- | --- |
| Steps for one job | about 5 | **3**: click, switch back, paste |
| Time for one job | about 1 minute | **about 5 seconds** |
| 30 jobs (a normal week of applying) | about 30 minutes | **under 3 minutes** |
| Finding the language needs and the deadline | read the post and note it yourself | **done for you** |
| Giving them to AI | paste the jobs one by one | **one file, all at once** |

**92% less time than copying by hand.** And it's not just faster: every job lands in the same tidy list, so you can sort, filter and compare them, and nothing gets lost when a post is taken down.

<sub>We timed saving a real job post by hand: about 1 minute. Long or messy pages take even longer.</sub>

## How it works

| 1. Add the button | 2. Click it on a job post | 3. Paste it back |
| --- | --- | --- |
| Drag **Grab JD** to your bookmarks bar. You only do this once. | On LinkedIn or any job page, click **Grab JD**. | Go back to JD Collector and press ⌘V (Ctrl+V on Windows). Done. |

Setup takes 30 seconds. The page walks you through it, and you can practise each step right there.

<img src="docs/images/job-list.png" alt="Your saved jobs in one list, with job type, languages, your star rating and where each job came from" width="100%">

## What it does

- **Saves the whole post.** Title, company, place, salary, deadline and the full text. Not just a link that may stop working.
- **Works where you look for jobs.** LinkedIn, Indeed, Pracuj.pl, Just Join IT and most company job pages. On any other site, select the text first, then click.
- **Reads language needs for you.** It shows which languages each job needs, and can hide the jobs that need a language you don't speak.
- **Helps you choose.** Give each job 1 to 5 stars, add notes, search and filter.
- **Spots doubles.** It knows when you save the same job twice.
- **Takes your list anywhere.** Export to Excel, or to a file you can give to AI.
- **English and Chinese.** Works on a phone too: copy a job post and paste it in.

## Let AI pick for you

Click **Export → JSON file**. Then send the file to ChatGPT, Claude or any AI, together with this message:

```text
These are the jobs I saved. About me: <your studies, skills, languages, where you want to work>.
1. Rank the jobs from best to worst fit for me. Give each a score from 0 to 100.
2. For each job: why it fits, what skills I'm missing, which languages it needs, and the deadline.
3. Tell me which 3 to apply to first, and what to stress in each application.
Answer with a table first, then a short plan.
```

## Is my data safe?

- **Your jobs never leave your computer.** There is no server, no account and no tracking.
- **The page can't go online.** It is locked so it can't connect to the internet at all. Even a bug couldn't send your list anywhere.
- **Keep a second copy if you like.** In Chrome or Edge, pick a folder on your computer. Every change is saved there too, with one backup per day.
- **The button only reads.** It reads the job page you're on and copies the job. Nothing else. [Read its code](src/bookmarklet/grab.js), it's one short file.

## Questions

**Is it really free?**
Yes, completely. It's open source (MIT).

**Which browsers work?**
Chrome, Edge, Brave, Arc and Safari on a computer. Saving to a folder needs Chrome or Edge. In other browsers, export a backup now and then.

**It doesn't work on a job site. What now?**
Select the job text with your mouse, then click **Grab JD**. And please [tell us which site](https://github.com/YushawnChen/jd-collector/issues/new?template=site-not-working.yml), so we can make it work.

**Can I use it offline?**
Yes. Download [`docs/index.html`](docs/index.html) and open it. Everything is inside that one file.

## Help make it better

The most helpful thing is **making it work on more job sites**. Each site is only a few lines in [`src/bookmarklet/grab.js`](src/bookmarklet/grab.js). Send us a job link that doesn't work, or a pull request. Translations live in [`src/lib/i18n.tsx`](src/lib/i18n.tsx).

```bash
npm install
npm run dev      # try your changes at http://localhost:5173
npm run build    # makes the one-file website in docs/index.html
```

Built with React, TypeScript, Vite, Tailwind CSS and shadcn/ui.

## Like it?

If JD Collector saved you some time, **give it a ⭐**. It helps other people find it.

[![Star History Chart](https://api.star-history.com/svg?repos=YushawnChen/jd-collector&type=Date)](https://star-history.com/#YushawnChen/jd-collector&Date)

---

MIT © 2026 Yushawn. JD Collector is an independent tool. It is not connected to LinkedIn, Indeed or any job site.
