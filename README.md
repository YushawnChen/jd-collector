<div align="center">

# JD Collector

### Save job posts into one list with one click.

92% less time than copy-paste. Free, no sign-up, and your jobs stay on your computer.

**[▶ Try it now](https://yushawnchen.github.io/jd-collector/)** · [中文说明](README.zh-CN.md)

[![GitHub stars](https://img.shields.io/github/stars/YushawnChen/jd-collector?style=flat)](https://github.com/YushawnChen/jd-collector/stargazers)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![Time saved vs copy-paste: 92%](https://img.shields.io/badge/time%20saved%20vs%20copy--paste-92%25-brightgreen)](#why-it-helps)

<img src="docs/images/demo.gif" alt="Click Grab JD on a job post, go back, press Cmd+V: the job is saved in your list" width="100%">

</div>

**In short:** you see a job you like, you click one button, and the whole job post goes into your list. Later you can compare your jobs, or hand them all to AI and ask which ones to apply to.

## Why it helps

Saving a job by hand takes about 5 steps: select the text, copy, switch to a doc, paste, add the link. That's about 1 minute per job, every time.

|  | By hand | With JD Collector |
| --- | --- | --- |
| Steps per job | about 5 | **3** |
| Time per job | about 1 minute | **about 5 seconds** |
| 30 jobs | about 30 minutes | **under 3 minutes** |

You also get things copy-paste can't give you:

- **Everything in one tidy list.** Sort it, filter it, rate each job.
- **Language needs spotted for you.** You see which languages each job asks for.
- **Nothing lost.** The post stays with you even after the company takes it down.

<sub>We timed saving a real job by hand: about 1 minute. Long or messy pages take longer.</sub>

## How to use it

| 1. Add the button | 2. Click it on a job post | 3. Paste it back |
| --- | --- | --- |
| Drag **Grab JD** to your bookmarks bar. You do this once. | On LinkedIn or any job page, click **Grab JD**. | Back in JD Collector, press ⌘V (Ctrl+V on Windows). |

Setup takes 30 seconds. The page shows you each step.

<img src="docs/images/job-list.png" alt="Your saved jobs in one list, with job type, languages, your star rating and where each job came from" width="100%">

## What you can do with it

- **Save the whole post:** title, company, place, salary, deadline and the full text.
- **Use it where you search:** LinkedIn, Indeed, Pracuj.pl, Just Join IT, Feishu Recruiting, Moka and most company job pages. Job posts in Chinese work too. On other sites, select the text first, then click.
- **Pick the right jobs:** give stars, write notes, search, and hide jobs that need a language you don't speak.
- **Avoid doubles:** it tells you when you save the same job twice.
- **Take it anywhere:** export to Excel, or to a file for AI.
- **In English or Chinese,** on a computer or a phone.

## Let AI pick for you

Click **Export → JSON file**, then send the file to ChatGPT, Claude or any AI with this message:

```text
These are the jobs I saved. About me: <your studies, skills, languages, where you want to work>.
1. Rank the jobs from best to worst fit for me. Give each a score from 0 to 100.
2. For each job: why it fits, what skills I'm missing, which languages it needs, and the deadline.
3. Tell me which 3 to apply to first, and what to stress in each application.
Answer with a table first, then a short plan.
```

## Is my data safe?

Yes.

- **Your jobs stay on your computer.** No server, no account, no tracking.
- **The page can't go online.** It's locked so it can't send anything anywhere, even by mistake.
- **The button only reads.** It reads the job page you're on and copies the job. [Its code](src/bookmarklet/grab.js) is one short file.

In Chrome or Edge you can also pick a folder, and every change is saved there too, with a backup each day.

## Questions

**Is it free?**
Yes. It's open source (MIT).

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

JD Collector turns "copy, paste, tidy up, repeat" into one click, so you spend less time saving jobs and more time picking the right ones.

If it saved you time, **give it a ⭐**. It helps other job seekers find it.

[![Star History Chart](https://api.star-history.com/svg?repos=YushawnChen/jd-collector&type=Date)](https://star-history.com/#YushawnChen/jd-collector&Date)

---

MIT © 2026 Yushawn. JD Collector is an independent tool. It is not connected to LinkedIn, Indeed or any job site.
