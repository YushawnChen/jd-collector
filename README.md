<div align="center">

# JD Collector

### Collect 30 job posts in minutes, then ask AI what they have in common.

By hand it takes half an hour. Free, no sign-up, and your jobs stay on your computer.

**[▶ Try it now](https://yushawnchen.github.io/jd-collector/)** · [中文说明](README.zh-CN.md)

[![GitHub stars](https://img.shields.io/github/stars/YushawnChen/jd-collector?style=flat)](https://github.com/YushawnChen/jd-collector/stargazers)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![Time saved vs copy-paste: 92%](https://img.shields.io/badge/time%20saved%20vs%20copy--paste-92%25-brightgreen)](#why-it-helps)

<img src="docs/images/demo.gif" alt="Click Grab JD on a job post, go back, press Cmd+V: the job is saved in your list" width="100%">

</div>

**Why I made it:** I wanted to know what skills 30 job posts had in common. Copying them by hand took about a minute each, so half an hour in total. So I made a free tool that does it in minutes: one click per job, then one file for your AI.

## Where it fits

| Step | Who does it |
| --- | --- |
| 1. Find jobs you like | You, on LinkedIn or any job site |
| 2. Save each one | **JD Collector**: one click per job |
| 3. Get one clean file | **JD Collector**: one click |
| 4. Analyze them | Your AI (ChatGPT, Claude, Codex…) or a spreadsheet |

JD Collector doesn't analyze anything. It makes sure the AI gets every job you liked, complete and tidy.

## Why it helps

Saving a job by hand means: select the text, copy, paste into a doc, fix the layout, add the link. About 1 minute per job.

|  | By hand | With JD Collector |
| --- | --- | --- |
| Time per job | about 1 minute | **about 5 seconds** |
| 30 jobs | about 30 minutes | **under 3 minutes** |
| What you end up with | a messy doc | **one file: full text, company, place, link, deadline** |

<sub>We timed saving a real job by hand: about 1 minute.</sub>

## How to use it

| 1. Add the button | 2. Click it on a job post | 3. Paste it back |
| --- | --- | --- |
| Drag **Grab JD** to your bookmarks bar. You do this once. | On LinkedIn or any job page, click **Grab JD**. | Back in JD Collector, press ⌘V (Ctrl+V on Windows). |

Setup takes 30 seconds. The page shows you each step.

<img src="docs/images/job-list.png" alt="Your saved jobs in one list, with job type, languages, your star rating and where each job came from" width="100%">

When you're done, click **Export → JSON file**. That's the file you give to AI.

## Then, in your AI

Attach the file, paste your CV, and send this. It follows the prompt guides from [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/long-context-tips) and [OpenAI](https://help.openai.com/en/articles/6654000-best-practices-for-prompt-engineering-with-the-openai-api): the documents come first, the question last, and the AI quotes the jobs instead of guessing.

```text
The attached file has job posts I saved. My CV is below.

<cv>
(paste your CV here)
</cv>

I want to know what these jobs really ask for, and what I'm missing.
1. List the requirements that appear across the jobs. Merge ones that mean the same thing.
   For each: how many jobs ask for it, and one short quote from a job.
2. Compare each requirement with my CV: have it / partly / missing.
   If my CV doesn't show it, write "not in CV". Don't guess.
3. Name the 3 gaps that matter most, and one way to close each.

Answer with a table first, then the 3 gaps.
```

## What it does

- **Saves the whole post:** title, company, place, salary, deadline and the full text.
- **Works where you search:** LinkedIn, Indeed, Pracuj.pl, Just Join IT, Feishu Recruiting, Moka and most company job pages, in English or Chinese. On other sites, select the text first, then click.
- **Helps you sort:** stars, notes, search, and a filter for the languages you speak.
- **Spots doubles:** it tells you when you save the same job twice.
- **Exports:** a JSON file for AI, or CSV for Excel.

## Is my data safe?

Yes. Your jobs stay on your computer: no server, no account, no tracking. The page is locked so it can't connect to the internet at all. The button only reads the job page you're on; [its code](src/bookmarklet/grab.js) is one short file. The file only goes to an AI when you send it.

## Questions

**Is it free?** Yes. It's open source (MIT).

**Which browsers?** Chrome, Edge, Brave, Arc and Safari on a computer.

**A job site doesn't work?** Select the job text, then click **Grab JD**. And please [tell us which site](https://github.com/YushawnChen/jd-collector/issues/new?template=site-not-working.yml).

**Offline?** Download [`docs/index.html`](docs/index.html) and open it.

## Help make it better

The most useful help is **support for more job sites**: each one is a few lines in [`src/bookmarklet/grab.js`](src/bookmarklet/grab.js), with a saved example page in `tests/fixtures/`.

```bash
npm install
npm run dev      # try your changes at http://localhost:5173
npm test         # checks the rules and runs Grab JD on the saved job pages
npm run build    # makes the one-file site in docs/index.html
```

## In one line

JD Collector turns half an hour of copy-paste into a few minutes, so you can ask your AI what your dream jobs have in common.

If it saved you time, **give it a ⭐**. It helps other job seekers find it.

[![Star History Chart](https://api.star-history.com/svg?repos=YushawnChen/jd-collector&type=Date)](https://star-history.com/#YushawnChen/jd-collector&Date)

---

MIT © 2026 Yushawn. JD Collector is an independent tool. It is not connected to LinkedIn, Indeed or any job site.
