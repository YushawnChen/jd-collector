// Data model, classification, clipboard parsing and browser storage for collected jobs.
// Values are stored as language-neutral keys; the UI translates them.

export type Status = "inbox" | "saved"
export type EmploymentType = "internship" | "part_time" | "full_time" | "graduate" | "contract" | "unknown"
export type WorkMode = "onsite" | "hybrid" | "remote" | "unknown"
export type Need = "required" | "nice" | "mentioned"
export type LangReq = { name: string; need: Need; detail?: string }

export type Job = {
  id: string
  jobKey: string
  url: string
  source: string
  title: string
  company: string
  location: string
  workMode: WorkMode
  employmentType: EmploymentType
  languages: LangReq[]
  level: string
  salary: string
  postedAt: string
  deadline: string
  description: string
  method: string
  status: Status
  interest: number
  note: string
  capturedAt: string
  updatedAt: string
}

export const EMPLOYMENT_TYPES: EmploymentType[] = ["internship", "part_time", "full_time", "graduate", "contract", "unknown"]
export const WORK_MODES: WorkMode[] = ["onsite", "hybrid", "remote", "unknown"]

export const LABELS = {
  en: {
    internship: "Internship", part_time: "Part-time", full_time: "Full-time", graduate: "Graduate programme", contract: "Contract", unknown: "Not stated",
    onsite: "On-site", hybrid: "Hybrid", remote: "Remote",
    required: "required", nice: "nice to have", mentioned: "mentioned",
  },
  zh: {
    internship: "实习", part_time: "兼职", full_time: "全职", graduate: "毕业生项目", contract: "合同工", unknown: "未写明",
    onsite: "现场", hybrid: "混合", remote: "远程",
    required: "必须", nice: "加分", mentioned: "有提到",
  },
} as const

export const LANG_NAMES_ZH: Record<string, string> = {
  English: "英语", Polish: "波兰语", German: "德语", French: "法语", Spanish: "西班牙语", Italian: "意大利语", Dutch: "荷兰语",
  Portuguese: "葡萄牙语", Swedish: "瑞典语", Danish: "丹麦语", Norwegian: "挪威语", Finnish: "芬兰语", Czech: "捷克语",
  Ukrainian: "乌克兰语", Russian: "俄语", Chinese: "中文", Japanese: "日语", Korean: "韩语", Arabic: "阿拉伯语", Turkish: "土耳其语", Hindi: "印地语",
}

/* ---------------- classification ---------------- */

// Where a job came from, in words people know: "Workday" rather than "nvidia.wd5.myworkdayjobs.com".
const SITE_NAMES: [RegExp, string][] = [
  [/(^|\.)linkedin\.com$/, "LinkedIn"], [/(^|\.)indeed\./, "Indeed"], [/(^|\.)glassdoor\./, "Glassdoor"],
  [/(^|\.)pracuj\.pl$/, "Pracuj.pl"], [/(^|\.)justjoin\.it$/, "Just Join IT"], [/(^|\.)rocketjobs\.pl$/, "RocketJobs"], [/(^|\.)theprotocol\.it$/, "theprotocol.it"],
  [/myworkdayjobs\.com$/, "Workday"], [/greenhouse\.io$/, "Greenhouse"], [/lever\.co$/, "Lever"], [/ashbyhq\.com$/, "Ashby"],
  [/smartrecruiters\.com$/, "SmartRecruiters"], [/teamtailor\.com$/, "Teamtailor"], [/recruitee\.com$/, "Recruitee"], [/workable\.com$/, "Workable"],
]
export function sourceFromUrl(url: string): string {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "")
    for (const [re, name] of SITE_NAMES) if (re.test(host)) return name
    return host.replace(/^(careers?|jobs?|karriere|kariera)\./, "")
  } catch {
    return ""
  }
}

/** The version of grab.js shipped with this page. Pastes from an older button get a gentle "please update". */
export const GRAB_VERSION = 5

/**
 * Compares the button that made a paste with this page.
 * "old": the button is older than this page, so it lacks the latest fixes.
 * "page": the button is newer, so this page is an old copy (a tab left open since before an update).
 */
export function buttonStatus(v: unknown): "ok" | "old" | "page" {
  const n = Number(v) || 1
  return n < GRAB_VERSION ? "old" : n > GRAB_VERSION ? "page" : "ok"
}

/** True when a key came from a real link, not just from title + company. */
export const keyHasLink = (key: string) => !key.includes("|")

export function jobKeyFor(url: string, title: string, company: string): string {
  const li = url.match(/currentJobId=(\d+)/) || url.match(/linkedin\.[^/]+\/jobs\/view\/(?:[^/?]*-)?(\d+)/)
  if (li) return `linkedin:${li[1]}`
  // Indeed names the job in ?jk= (job page) or ?vjk= (job open beside a search).
  const indeed = /indeed\./.test(url) && (url.match(/[?&](?:jk|vjk)=([\w-]+)/) || [])[1]
  if (indeed) return `indeed:${indeed.toLowerCase()}`
  try {
    const u = new URL(url)
    if (u.protocol === "file:" || !u.hostname) throw new Error()
    const keep = ["gh_jid", "jobId", "jid", "id", "job", "jobid", "pid", "jk", "jobReqId", "reqId", "req", "requisitionId", "positionId", "postingId", "ad"]
    const params = keep.filter((k) => u.searchParams.get(k)).map((k) => `${k}=${u.searchParams.get(k)}`)
    return `${u.hostname.replace(/^www\./, "")}${u.pathname.replace(/\/$/, "")}${params.length ? "?" + params.join("&") : ""}`.toLowerCase()
  } catch {
    return `${title}|${company}`.toLowerCase()
  }
}

const INTERN = /\b(intern|internship|trainee|werkstudent|praktikum)\b|staż|stażyst|praktyk|\bstage\b|stagiaire|实习/
const GRADUATE = /graduate (programme|program)|early careers?|new grad|absolwent|校招|校园招聘|应届|管培生|管理培训生/
const PART = /part[- ]?time|student job|pół etatu|niepełny wymiar|teilzeit|兼职/
const FULL = /full[- ]?time|pełny etat|umowa o pracę|vollzeit|permanent|全职|社招|社会招聘/
function typeIn(s: string, contract: boolean): EmploymentType {
  if (INTERN.test(s)) return "internship"
  if (GRADUATE.test(s)) return "graduate"
  if (PART.test(s)) return "part_time"
  if (contract && /\bcontract(or)?\b|b2b|temporary|freelance/.test(s)) return "contract"
  if (FULL.test(s)) return "full_time"
  return "unknown"
}
function mapEmployment(raw: string, title: string, text: string): EmploymentType {
  const fromRaw = typeIn(raw.toLowerCase().replace(/_/g, " "), true)
  if (fromRaw !== "unknown") return fromRaw
  const fromTitle = typeIn(title.toLowerCase(), false)
  if (fromTitle !== "unknown") return fromTitle
  // In the description, "internship experience" or "previous internships" describe the candidate, not this job.
  const d = text.slice(0, 3000).toLowerCase()
    .replace(/(previous|prior|past|relevant|completed|any|an?|some|first)?\s*(internships?|traineeships?)\s*(experience|or (work|job) experience|is a plus|are a plus|is an advantage)/g, " ")
    .replace(/experience (from|in|with|during|through) (an? |your )?(internships?|traineeships?)/g, " ")
  const full = FULL.test(d)
  const ownIntern = /\b(this|our|the|paid|summer|winter|\d+[- ]month) (internship|traineeship)|internship (program(me)?|position|role|opportunity|offer)|as an? intern\b/.test(d)
  if (full && !ownIntern) return "full_time"
  return typeIn(d, false)
}

function mapWorkMode(raw: string, text: string): WorkMode {
  const s = `${raw} ${text.slice(0, 4000)}`.toLowerCase()
    .replace(/(不支持|不接受|非|不可|无法)(远程|居家|混合)|\b(not|no|non)[- ](fully )?(remote|hybrid)\b|\b(remote|hybrid)( work(ing)?)? (is )?(not|isn['’]t) (possible|available|an option|offered)|\bwithout (the )?(option|possibility) (of|to work) (remote|hybrid)/g, " ")
  if (/\bhybrid|hybrydow|混合办公|混合模式/.test(s)) return "hybrid"
  if (/\bremote\b|zdaln|telecommute|work from home|home office|远程办公|远程工作|居家办公|在家办公|可远程/.test(s)) return "remote"
  if (/on-?site|stacjonarn|in the office|vor ort|坐班|驻场|到岗办公|现场办公/.test(s)) return "onsite"
  return "unknown"
}

const LANGS: [string, RegExp][] = [
  ["English", /\benglish\b|angielsk|englisch|anglais|inglés|英语|英文|雅思|托福|\bielts\b|\btoefl\b|cet-?[46]|[四六]级/i],
  ["Polish", /\bpolish\b|polsk|polnisch|波兰语/i],
  ["German", /\bgerman\b|niemieck|deutsch|德语|德文/i],
  ["French", /\bfrench\b|francusk|französisch|français|法语|法文/i],
  ["Spanish", /\bspanish\b|hiszpańsk|spanisch|español|西班牙语/i],
  ["Italian", /\bitalian\b|włosk|italienisch/i],
  ["Dutch", /\bdutch\b|niderlandzk|niederländisch/i],
  ["Portuguese", /\bportuguese\b|portugalsk/i],
  ["Swedish", /\bswedish\b|szwedzk/i],
  ["Danish", /\bdanish\b|duńsk/i],
  ["Norwegian", /\bnorwegian\b|norwesk/i],
  ["Finnish", /\bfinnish\b|fińsk/i],
  ["Czech", /\bczech\b|czesk/i],
  ["Ukrainian", /\bukrainian\b|ukraińsk/i],
  ["Russian", /\brussian\b|rosyjsk|俄语/i],
  ["Chinese", /\b(chinese|mandarin|cantonese)\b|chińsk|普通话|粤语|汉语|中文(读写|听说|母语|流利|沟通)/i],
  ["Japanese", /\bjapanese\b|japońsk|日语|日文|jlpt/i],
  ["Korean", /\bkorean\b|koreańsk|韩语|韩文/i],
  ["Arabic", /\barabic\b|arabsk/i],
  ["Turkish", /\bturkish\b|tureck/i],
]
const REQ = /(fluent|fluency|native|required|must|mandatory|very good|good|proficient|proficiency|advanced|excellent|strong|business|c1|c2|b2|biegł|dobra znajomość|wymagan|fließend|verhandlungssicher|熟练|流利|精通|良好|优秀|要求|必须|具备|读写|听说|工作语言|六级|cet-?6|雅思|托福)/i
const NOT_NEEDED = /\b(not|no|isn['’]t|aren['’]t|without)\b[^.;\n]{0,25}\b(required|needed|necessary|mandatory|essential|must)\b|\bnot (a )?(requirement|must)\b|\bno need\b|nie (jest )?(wymagan|potrzebn|konieczn)|niewymagan|nicht (erforderlich|notwendig|nötig)|keine .{0,20}kenntnisse|不要求|无需|不需要|不限/i
const NICE = /(plus|advantage|nice to have|asset|bonus|preferred|welcome|desirable|mile widzian|atut|von vorteil|优先|加分|更佳|者佳)/i

/** Detects the language the posting itself is written in (only the common non-English ones). */
function postingLanguage(text: string): string | null {
  const head = ` ${text.slice(0, 2500).toLowerCase()} `
  const count = (re: RegExp) => (head.match(re) || []).length
  const en = count(/\s(the|and|you|with|our|will|for)\s/g)
  const scores: [string, number][] = [
    ["Polish", count(/\s(i|w|z|na|do|się|oraz|jest|będzie|dla)\s/g) + count(/[ąćęłńśźż]/g)],
    ["German", count(/\s(und|die|der|das|wir|sie|mit|für|ist)\s/g) + count(/[äöüß]/g)],
    ["French", count(/\s(et|les|des|vous|nous|pour|avec|une)\s/g)],
    ["Spanish", count(/\s(y|los|las|para|con|una|nuestro)\s/g) + count(/ñ/g)],
    ["Dutch", count(/\s(en|het|van|wij|jij|je|met|voor)\s/g)],
    ["Italian", count(/\s(e|il|gli|per|con|una|nostro)\s/g)],
  ]
  scores.sort((a, b) => b[1] - a[1])
  // Mostly Chinese characters: the job is written in Chinese.
  const han = (head.match(/[\u4e00-\u9fff]/g) || []).length
  if (han > 40 && han > head.replace(/\s/g, "").length * 0.3) return "Chinese"
  return scores[0][1] >= 12 && scores[0][1] > en * 1.5 ? scores[0][0] : null
}

/** The part of the sentence that talks about this language, so "English required, Polish a plus" isn't read as English being a plus. */
function clauseAround(text: string, start: number, end: number): string {
  const STOP = /[.;!?\n•。；！？，]|,\s|\s(and|or|oraz|lub|und|oder)\s/gi
  let from = Math.max(0, start - 80)
  let to = Math.min(text.length, end + 80)
  const before = text.slice(from, start)
  let last = -1
  for (const m of before.matchAll(STOP)) last = m.index! + m[0].length
  if (last >= 0) from += last
  const after = text.slice(end, to)
  const next = after.search(STOP)
  if (next >= 0) to = end + next
  return text.slice(from, to)
}

export function detectLanguages(text: string): LangReq[] {
  const out: LangReq[] = []
  const written = postingLanguage(text)
  if (written) out.push({ name: written, need: "required", detail: "posting written in it" })
  for (const [name, re] of LANGS) {
    if (out.some((l) => l.name === name)) continue
    const g = new RegExp(re.source, "gi")
    let m: RegExpExecArray | null
    let need: Need | null = null
    let detail = ""
    while ((m = g.exec(text))) {
      const around = clauseAround(text, m.index, m.index + m[0].length)
      const level = around.match(/\b(A1|A2|B1|B2|C1|C2)\b/)
      if (level) detail = level[1]
      if (NOT_NEEDED.test(around)) need = need || "mentioned"
      else if (NICE.test(around)) need = need === "required" ? need : "nice"
      else if (REQ.test(around)) need = "required"
      else need = need || "mentioned"
    }
    if (need) out.push({ name, need, ...(detail ? { detail } : {}) })
  }
  return out
}

export function formatLanguages(langs: LangReq[], lang: "en" | "zh"): string {
  return langs
    .map((l) => {
      const name = lang === "zh" ? LANG_NAMES_ZH[l.name] ?? l.name : l.name
      const parts = [l.detail && /^[ABC][12]$/.test(l.detail) ? l.detail : "", LABELS[lang][l.need]].filter(Boolean)
      return lang === "zh" ? `${name}（${parts.join("，")}）` : `${name} (${parts.join(", ")})`
    })
    .join(lang === "zh" ? "，" : ", ")
}

/** Parses the editable "English (C1, required), Polish (required)" text back into structured requirements. */
export function parseLanguages(input: string): LangReq[] {
  const zhToEn = Object.fromEntries(Object.entries(LANG_NAMES_ZH).map(([k, v]) => [v, k]))
  return input
    .split(/[,，;；]\s*(?![^(（]*[)）])/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const m = part.match(/^([^(（]+)[(（]?([^)）]*)[)）]?$/)
      const rawName = (m ? m[1] : part).trim()
      const inside = (m ? m[2] : "").toLowerCase()
      const name = zhToEn[rawName] ?? rawName.charAt(0).toUpperCase() + rawName.slice(1)
      const need: Need = /nice|plus|加分/.test(inside) ? "nice" : /mention|提到/.test(inside) ? "mentioned" : "required"
      const level = inside.match(/\b(a1|a2|b1|b2|c1|c2)\b/)
      return { name, need, ...(level ? { detail: level[1].toUpperCase() } : {}) }
    })
}

function pick(re: RegExp, text: string, max = 70): string {
  const m = text.match(re)
  return m ? m[0].replace(/\s+/g, " ").trim().slice(0, max) : ""
}

/**
 * Any written date -> YYYY-MM-DD, or "" if it isn't a real date.
 * 31/12/2026 and 12/31/2026 both work: a number over 12 shows which part is the day. When both could be, day first (as in Europe).
 */
export function normalizeDate(raw: string): string {
  const s = String(raw || "").trim()
  const valid = (y: number, m: number, d: number) => {
    const t = new Date(Date.UTC(y, m - 1, d))
    return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d
  }
  const iso = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)
  if (iso) {
    const [y, m, d] = [+iso[1], +iso[2], +iso[3]]
    return valid(y, m, d) ? `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}` : ""
  }
  const e = s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{2}|\d{4})$/)
  if (!e) return ""
  const y = e[3].length === 2 ? 2000 + +e[3] : +e[3]
  let [d, m] = [+e[1], +e[2]]
  if (m > 12 && d <= 12) [d, m] = [m, d]
  return valid(y, m, d) ? `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}` : ""
}

function findDeadline(text: string): string {
  const m = text.match(/(deadline|apply by|applications? (close|until)|until|do dnia|termin)[^\n]{0,20}?(\d{4}-\d{2}-\d{2}|\d{1,2}[./-]\d{1,2}[./-]\d{2,4})/i)
  return m ? normalizeDate(m[3]) : ""
}

export type Captured = {
  url?: string; title?: string; company?: string; location?: string; workMode?: string
  employmentType?: string; salary?: string; postedAt?: string; deadline?: string
  description?: string; method?: string; capturedAt?: string
  /** Version of the Grab JD script that made this (see grab.js). */
  v?: number
  /** Languages the page lists on their own, with levels (e.g. Just Join IT's "Polish C2"). They are requirements. */
  pageLanguages?: { name: string; level?: string }[]
}

/** Description-based languages, plus the ones the page lists on their own (those win: they are the site's own requirements). */
function languagesFor(c: Captured, description: string): LangReq[] {
  const found = detectLanguages(description)
  for (const p of Array.isArray(c.pageLanguages) ? c.pageLanguages : []) {
    if (!p || typeof p.name !== "string" || !p.name) continue
    const level = /^(A1|A2|B1|B2|C1|C2)$/i.test(p.level || "") ? p.level!.toUpperCase() : /native/i.test(p.level || "") ? "native" : ""
    const entry: LangReq = { name: p.name, need: "required", ...(level ? { detail: level } : {}) }
    const i = found.findIndex((l) => l.name === p.name)
    if (i >= 0) found[i] = entry
    else found.push(entry)
  }
  return found
}

export function newId() {
  return `j${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

/* ---------------- safety: everything from a clipboard or a file is untrusted ---------------- */

/** Only real web links are kept. "javascript:", "data:" and the like are dropped, so a link can never run code. */
export function safeUrl(raw: unknown): string {
  const s = String(raw ?? "").trim()
  if (!s) return ""
  try {
    const u = new URL(s)
    return u.protocol === "https:" || u.protocol === "http:" ? u.href.slice(0, 2000) : ""
  } catch {
    return ""
  }
}
/** A plain string of reasonable size, whatever came in (objects, numbers, megabytes of text). */
const str = (v: unknown, max: number) => (typeof v === "string" ? v : v == null ? "" : typeof v === "number" ? String(v) : "").slice(0, max)
const LIMIT = { title: 300, short: 500, description: 200_000, note: 20_000 }

export function toJob(c: Captured): Job {
  const description = str(c.description, LIMIT.description).trim()
  const url = safeUrl(c.url)
  const title = str(c.title, LIMIT.title).trim()
  const company = str(c.company, LIMIT.short).trim()
  const now = new Date().toISOString()
  return {
    id: newId(),
    jobKey: jobKeyFor(url, title, company),
    url,
    source: sourceFromUrl(url),
    title,
    company,
    location: str(c.location, LIMIT.short).trim(),
    workMode: mapWorkMode(c.workMode || "", description),
    employmentType: mapEmployment(c.employmentType || "", title, description),
    languages: languagesFor(c, description),
    level: pick(/(final|last|penultimate|3rd|4th|third|fourth|second|2nd|1st|first)[- ]year[^.\n]{0,40}|currently (enrolled|pursuing)[^.\n]{0,50}|(bachelor|master)'?s? (student|degree)[^.\n]{0,40}|status(u)? studenta[^.\n]{0,30}|student(em|ką)? (iii|iv|ostatniego|3|4)[^.\n]{0,30}/i, description),
    salary: (cleanSalary(c.salary) || pick(/\d+(\.\d+)?\s*[kK千]\s*[-–~～至到]\s*\d+(\.\d+)?\s*[kK千](\s*[·×*]\s*\d+\s*薪)?|\d+(\.\d+)?\s*[-–~～至到]\s*\d+(\.\d+)?\s*万(\s*\/\s*年|每年)?|\d+\s*([-–~～至到]\s*\d+\s*)?元\s*\/\s*(天|日|月|小时|时)|(RMB|CNY|¥|￥)\s*\d[\d,.]*(\s*[-–~～]\s*\d[\d,.]*)?|\d[\d\s.,]*\s*[-–—]\s*\d[\d\s.,]*\s*(pln|zł|zl|eur|€|usd|\$|gbp|£|chf|sek|dkk|nok)[^\n]{0,25}|\d[\d\s.,]{2,}\s*(pln|zł|eur|€|gbp|£|usd)\s*(monthly|gross|brutto|netto|\/\s*(mth|month|mies|year|yr))?/i, description, 60)).trim(),
    postedAt: (c.postedAt || "").slice(0, 10),
    deadline: normalizeDate(c.deadline || "") || findDeadline(description),
    description,
    method: c.method || "text",
    status: "inbox",
    interest: 0,
    note: "",
    capturedAt: c.capturedAt || now,
    updatedAt: now,
  }
}

export type Gap = "gapTitle" | "gapCompany" | "gapLink" | "gapShort" | "gapCheck"
/** Which fields still need a human look. */
export function missing(j: Job): Gap[] {
  const out: Gap[] = []
  if (!j.title) out.push("gapTitle")
  if (!j.company) out.push("gapCompany")
  if (!j.url || j.url.startsWith("file:")) out.push("gapLink")
  // Chinese characters count double, so a complete Chinese JD isn't flagged as too short.
  if (j.description.length + (j.description.match(/[\u3400-\u9fff]/g) || []).length < 200) out.push("gapShort")
  if (j.method === "generic" || j.method === "text") out.push("gapCheck")
  return out
}

/* ---------------- clipboard parsing ---------------- */

export function fromClipboard(html: string, plain: string): Captured | { error: "pasteEmpty" | "pasteLinkOnly" | "pasteTooShort" } {
  const m = html.match(/data-jdc="([A-Za-z0-9+/=]+)"/)
  if (m) {
    try {
      const c = JSON.parse(decodeURIComponent(escape(atob(m[1])))) as Captured & { fail?: string }
      if (c.fail || !(c.title || c.description)) return { error: "pasteEmpty" }
      return c
    } catch {
      /* fall through to plain text */
    }
  }
  const text = (plain || "").trim()
  if (!text) return { error: "pasteEmpty" }
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
  const urlLine = lines.find((l) => /^https?:\/\//.test(l)) || ""
  const rest = lines.filter((l) => l !== urlLine)
  // Only a link: say so. Some text, but too little to be a job ad: say that instead (it isn't "just a link").
  if (!rest.length) return { error: urlLine ? "pasteLinkOnly" : "pasteEmpty" }
  // Chinese, Japanese and Korean don't put spaces between words: each character counts as one word (and two letters of length).
  const joined = rest.join(" ")
  const cjk = (joined.match(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/g) || []).length
  const words = joined.replace(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/g, " ").split(/\s+/).filter(Boolean).length + cjk
  if (joined.length + cjk < 40 || words < 6) return { error: "pasteTooShort" }
  const sep = rest.find((l) => / · /.test(l))
  const [company, location] = sep ? sep.split(" · ").map((s) => s.trim()) : [rest[1] && rest[1].length < 60 ? rest[1] : "", ""]
  return { url: urlLine, title: rest[0].slice(0, 200), company, location, description: text, method: "text" }
}

/* ---------------- migration from earlier versions ---------------- */

const OLD_TYPE: Record<string, EmploymentType> = { 实习: "internship", "兼职/学生工": "part_time", 全职: "full_time", 毕业生项目: "graduate", 合同工: "contract", 未写: "unknown" }
const OLD_MODE: Record<string, WorkMode> = { 现场: "onsite", 混合: "hybrid", 远程: "remote", 未写: "unknown" }

/** A salary must contain a number; anything else ("unavailable unavailable / unavailable") is dropped. */
export function cleanSalary(s: unknown): string {
  const v = String(s ?? "").trim()
  return /\d/.test(v) && !/unavailable/i.test(v) ? v : ""
}

export function normalize(j: Partial<Job> & Record<string, unknown>): Job {
  const base = toJob({ url: j.url, title: j.title, company: j.company, location: j.location, description: j.description, method: j.method as string, capturedAt: j.capturedAt })
  // Older versions had a "category"; it was too often wrong, so it is dropped.
  const old = { ...j }
  delete old.field
  return {
    ...base,
    ...old,
    deadline: normalizeDate(String(j.deadline || "")) || (j.deadline ? "" : base.deadline),
    postedAt: normalizeDate(String(j.postedAt || "")) || (j.postedAt ? "" : base.postedAt),
    jobKey: str(j.jobKey, 2100) || base.jobKey,
    source: sourceFromUrl(safeUrl(j.url)) || str(j.source, 80),
    employmentType: (EMPLOYMENT_TYPES as string[]).includes(String(j.employmentType)) ? (j.employmentType as EmploymentType) : OLD_TYPE[String(j.employmentType)] ?? base.employmentType,
    workMode: (WORK_MODES as string[]).includes(String(j.workMode)) ? (j.workMode as WorkMode) : OLD_MODE[String(j.workMode)] ?? base.workMode,
    languages: Array.isArray(j.languages)
      ? (j.languages as unknown[])
          .filter((l): l is LangReq => !!l && typeof (l as LangReq).name === "string")
          .slice(0, 20)
          .map((l) => ({ name: l.name.slice(0, 40), need: (["required", "nice", "mentioned"] as const).includes(l.need) ? l.need : "mentioned", ...(typeof l.detail === "string" ? { detail: l.detail.slice(0, 40) } : {}) }))
      : base.languages,
    status: j.status === "saved" ? "saved" : "inbox",
    interest: Math.min(5, Math.max(0, Math.round(Number(j.interest) || 0))),
    // Every text field is a string of sane size, and the link is a real web link (files can't smuggle in anything else).
    url: safeUrl(j.url),
    title: str(j.title, LIMIT.title),
    company: str(j.company, LIMIT.short),
    location: str(j.location, LIMIT.short),
    level: str(j.level, LIMIT.short),
    salary: str(cleanSalary(j.salary) || base.salary, LIMIT.short),
    description: str(j.description, LIMIT.description),
    note: str(j.note, LIMIT.note),
    method: str(j.method, 40),
    id: str(j.id, 80) || base.id,
    capturedAt: str(j.capturedAt, 40) || base.capturedAt,
    updatedAt: str(j.updatedAt, 40) || base.updatedAt,
  } as Job
}

/* ---------------- browser storage ---------------- */

const KEY = "jd-collector.v3"
const OLD_KEYS = ["jd-collector.v2", "warsaw-jd-tracker.v1"]
const META = "jd-collector.meta"
/** localStorage keys, so other open tabs can be kept in sync. */
export const STORAGE_KEYS = { jobs: KEY, meta: META, deleted: "jd-collector.deleted" }

export type StoredMeta = {
  savedAt: string
  changesSinceExport: number
  /** Getting-started checklist: the button was dragged out / the user has grabbed a job once / they hid the card. */
  installed: boolean
  tried: boolean
  guideHidden: boolean
  /** Asked once for a GitHub star, after a few saved jobs. */
  starAsked?: boolean
  /** Version of the button used for the last grab. Lets the page say "your button is old" as soon as it opens. */
  grabV?: number
  folderName?: string
}

export function loadJobs(): { jobs: Job[]; ok: boolean } {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { jobs: (JSON.parse(raw) as Job[]).map((j) => normalize(j as never)), ok: true }
    for (const k of OLD_KEYS) {
      const old = localStorage.getItem(k)
      if (old) {
        const list = JSON.parse(old) as Record<string, unknown>[]
        const jobs = list.map((o) => normalize({ ...o, description: (o.description as string) || (o.raw as string) || "", note: (o.note as string) || (o.notes as string) || "" } as never))
        return { jobs, ok: true }
      }
    }
    return { jobs: [], ok: true }
  } catch {
    return { jobs: [], ok: false }
  }
}

export function saveJobs(jobs: Job[]): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(jobs))
    return true
  } catch {
    return false
  }
}

export function loadMeta(): StoredMeta {
  const d: StoredMeta = { savedAt: "", changesSinceExport: 0, installed: false, tried: false, guideHidden: false }
  try {
    return { ...d, ...(JSON.parse(localStorage.getItem(META) || "{}") as Partial<StoredMeta>) }
  } catch {
    return d
  }
}

export function saveMeta(meta: StoredMeta) {
  try {
    localStorage.setItem(META, JSON.stringify(meta))
  } catch {
    /* storage unavailable */
  }
}

/* ---------------- files ---------------- */

/** Deleted jobs, by id and by link key, with the time they were deleted. Lets a stale copy never bring them back. */
export type Deleted = Record<string, string>
export type BackupFile = { app: "jd-collector"; version: 3; savedAt: string; jobs: Job[]; deleted?: Deleted }

export function toBackup(jobs: Job[], savedAt = new Date().toISOString(), deleted: Deleted = {}): BackupFile {
  return { app: "jd-collector", version: 3, savedAt, jobs, deleted }
}

/* ---------------- deletions ---------------- */
const DELETED = "jd-collector.deleted"
const KEEP_DELETED_DAYS = 120
export function loadDeleted(): Deleted {
  try {
    return JSON.parse(localStorage.getItem(DELETED) || "{}") as Deleted
  } catch {
    return {}
  }
}
export function saveDeleted(d: Deleted): boolean {
  try {
    localStorage.setItem(DELETED, JSON.stringify(d))
    return true
  } catch {
    return false
  }
}
/** Both sides' deletions; the later time wins; very old ones are forgotten. */
export function mergeDeleted(a: Deleted = {}, b: Deleted = {}): Deleted {
  const cutoff = new Date(Date.now() - KEEP_DELETED_DAYS * 864e5).toISOString()
  const out: Deleted = {}
  for (const [k, v] of [...Object.entries(a), ...Object.entries(b)]) if (v >= cutoff && (!out[k] || v > out[k])) out[k] = v
  return out
}
export function tombstonesFor(jobs: Job[], when = new Date().toISOString()): Deleted {
  const d: Deleted = {}
  for (const j of jobs) {
    d[`id:${j.id}`] = when
    const key = jobKeyFor(j.url, j.title, j.company)
    if (keyHasLink(key)) d[`key:${key}`] = when
  }
  return d
}
/** Was this job deleted after it was last changed? */
export function isDeleted(j: Job, d: Deleted): boolean {
  const changed = j.updatedAt || j.capturedAt || ""
  const byId = d[`id:${j.id}`]
  const key = jobKeyFor(j.url, j.title, j.company)
  const byKey = keyHasLink(key) ? d[`key:${key}`] : undefined
  return (!!byId && byId >= changed) || (!!byKey && byKey >= changed)
}

/** Reads a JD Collector backup. Files from other apps are refused; repeated jobs inside the file count once. */
export function fromBackupText(text: string): { jobs: Job[]; savedAt: string; deleted: Deleted } {
  const data = JSON.parse(text) as (Partial<BackupFile> & Record<string, unknown>) | Job[]
  if (!Array.isArray(data) && data.app !== undefined && data.app !== "jd-collector") throw new Error("another app's file")
  const list = Array.isArray(data) ? data : data.jobs
  if (!Array.isArray(list)) throw new Error("not a backup")
  const looksLikeJob = (j: unknown) => !!j && typeof j === "object" && typeof (j as Job).title === "string" && (typeof (j as Job).description === "string" || typeof (j as Job).url === "string")
  if (list.length && !list.some(looksLikeJob)) throw new Error("not a backup")
  const jobs = mergeJobs([], list.filter(looksLikeJob).map((j) => normalize(j as never)))
  const deleted = !Array.isArray(data) && data.deleted && typeof data.deleted === "object" ? (data.deleted as Deleted) : {}
  return { jobs, savedAt: Array.isArray(data) ? "" : String(data.savedAt || ""), deleted }
}

export function download(name: string, content: string, type: string) {
  const blob = new Blob([content], { type })
  const a = document.createElement("a")
  a.href = URL.createObjectURL(blob)
  a.download = name
  document.body.appendChild(a)
  a.click()
  setTimeout(() => {
    URL.revokeObjectURL(a.href)
    a.remove()
  }, 500)
}

export function toCsv(jobs: Job[]): string {
  const cols: [string, (j: Job) => unknown][] = [
    ["status", (j) => j.status], ["title", (j) => j.title], ["company", (j) => j.company], ["location", (j) => j.location],
    ["work_mode", (j) => j.workMode], ["type", (j) => j.employmentType],
    ["languages", (j) => formatLanguages(j.languages, "en")], ["who_can_apply", (j) => j.level], ["salary", (j) => j.salary],
    ["posted", (j) => j.postedAt], ["deadline", (j) => j.deadline], ["source", (j) => j.source], ["url", (j) => j.url],
    ["interest", (j) => j.interest || ""], ["notes", (j) => j.note], ["saved_at", (j) => j.capturedAt], ["description", (j) => j.description],
  ]
  // A cell starting with = + - @ (or a tab/return) would run as a formula in Excel or Sheets: prefix it so it stays text.
  const esc = (v: unknown) => {
    const s = String(v ?? "")
    return `"${(/^[=+\-@\t\r]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`
  }
  return "﻿" + cols.map((c) => c[0]).join(",") + "\n" + jobs.map((j) => cols.map((c) => esc(c[1](j))).join(",")).join("\n")
}

/** Union of two lists by id; the newer edit wins. Used when restoring so nothing is lost. */
/**
 * Two copies of the same job: take the newer one, but never lose a personal judgement or text.
 * A note, a star rating and "checked" survive from either side; the fuller description is kept.
 */
function combine(x: Job, y: Job): Job {
  const [n, o] = (x.updatedAt || x.capturedAt || "") >= (y.updatedAt || y.capturedAt || "") ? [x, y] : [y, x]
  return {
    ...n,
    note: n.note || o.note,
    interest: n.interest || o.interest,
    status: n.status === "saved" || o.status === "saved" ? "saved" : "inbox",
    description: (o.description || "").length > (n.description || "").length ? o.description : n.description,
    languages: n.languages?.length ? n.languages : o.languages,
    salary: n.salary || o.salary,
    deadline: n.deadline || o.deadline,
  }
}

export function mergeJobs(a: Job[], b: Job[], deleted: Deleted = {}): Job[] {
  const newer = combine
  const byId = new Map<string, Job>()
  for (const j of [...a, ...b]) {
    const prev = byId.get(j.id)
    byId.set(j.id, prev ? newer(j, prev) : j)
  }
  // The same job grabbed separately in two places has two ids but one link: keep one.
  const byKey = new Map<string, Job>()
  const out: Job[] = []
  for (const j of byId.values()) {
    const key = jobKeyFor(j.url, j.title, j.company)
    if (!keyHasLink(key)) { out.push(j); continue }
    const prev = byKey.get(key)
    byKey.set(key, prev ? newer(j, prev) : j)
  }
  return [...out, ...byKey.values()].filter((j) => !isDeleted(j, deleted)).sort((x, y) => (y.capturedAt || "").localeCompare(x.capturedAt || ""))
}

/** For importing: only jobs that aren't here yet (by id or link). Jobs already here are left exactly as they are. */
export function onlyNew(current: Job[], incoming: Job[]): Job[] {
  const ids = new Set(current.map((j) => j.id))
  return mergeJobs([], incoming).filter((j) => !ids.has(j.id) && !findDuplicate(current, j))
}

/** The job already in the list that is the same posting, if any. Same link = same job; title + company only counts when a link is missing. */
export function findDuplicate(list: Job[], job: Job, exceptId?: string): Job | undefined {
  const key = jobKeyFor(job.url, job.title, job.company)
  return list.find((j) => {
    if (j.id === exceptId) return false
    const k = jobKeyFor(j.url, j.title, j.company)
    if (keyHasLink(key) && keyHasLink(k)) return k === key
    return !!job.title && j.title.trim().toLowerCase() === job.title.trim().toLowerCase() && j.company.trim().toLowerCase() === job.company.trim().toLowerCase()
  })
}
