// The data rules: what a job is, how languages / job type / work mode / dates are read,
// how copies are merged, and what an import or paste is allowed to bring in.
import { describe, expect, it } from "vitest"
import {
  GRAB_VERSION, buttonStatus, detectLanguages, findDuplicate, fromBackupText, fromClipboard, isDeleted, mergeDeleted, mergeJobs,
  normalizeDate, onlyNew, safeUrl, toBackup, toCsv, toJob, tombstonesFor,
} from "@/lib/jobs"

const desc = "About the role. ".repeat(20)
const mk = (o: Record<string, unknown>) => toJob({ method: "jsonld", description: desc, ...o })
const need = (text: string, name: string) => detectLanguages(text).find((l) => l.name === name)

describe("languages", () => {
  it("reads required, nice to have and not required", () => {
    expect(need("Polish is not required. English B2 required.", "Polish")?.need).toBe("mentioned")
    expect(need("Polish is not required. English B2 required.", "English")).toMatchObject({ need: "required", detail: "B2" })
    expect(need("Fluent English required; Polish is a plus.", "Polish")?.need).toBe("nice")
    expect(need("Good German language skills required.", "German")?.need).toBe("required")
  })
  it("reads Chinese job ads", () => {
    expect(need("英语六级以上，能作为工作语言。日语优先。", "English")?.need).toBe("required")
    expect(need("英语六级以上，能作为工作语言。日语优先。", "Japanese")?.need).toBe("nice")
    expect(need("本岗位不要求英语。", "English")?.need).toBe("mentioned")
    expect(need("岗位职责：负责用户增长分析，搭建数据看板，和产品、运营一起找到增长机会。任职要求：统计、数学或计算机相关专业，熟悉 SQL。", "Chinese")?.need).toBe("required")
  })
})

describe("job type and work mode", () => {
  it("doesn't mistake 'internship experience' for an internship", () => {
    const j = mk({ title: "Business Analyst", company: "Z", description: "This is a full-time, on-site position. Previous internship experience is a plus. The role is not remote. " + desc })
    expect(j.employmentType).toBe("full_time")
    expect(j.workMode).toBe("onsite")
  })
  it("keeps real internships and remote jobs", () => {
    expect(mk({ title: "Young Talents program", company: "Z", description: "This internship lasts 6 months, full-time availability. " + desc }).employmentType).toBe("internship")
    expect(mk({ title: "Data Intern", company: "Z" }).employmentType).toBe("internship")
    expect(mk({ title: "Dev", company: "Z", description: "Fully remote role. " + desc }).workMode).toBe("remote")
    expect(mk({ title: "Engineer", company: "Z", employmentType: "FULL_TIME", description: "internship program " + desc }).employmentType).toBe("full_time")
  })
  it("reads Chinese job types and work modes", () => {
    expect(mk({ title: "数据分析实习生", company: "Z" }).employmentType).toBe("internship")
    expect(mk({ title: "2027届校招-产品经理", company: "Z" }).employmentType).toBe("graduate")
    expect(mk({ title: "运营", company: "Z", description: "支持远程办公。" + desc }).workMode).toBe("remote")
    expect(mk({ title: "运营", company: "Z", description: "不支持远程，需到岗办公。" + desc }).workMode).toBe("onsite")
    expect(mk({ title: "运营", company: "Z", description: "混合办公，每周两天在家。" + desc }).workMode).toBe("hybrid")
  })
})

describe("salary", () => {
  it("finds Chinese salary formats", () => {
    expect(mk({ title: "T", company: "Z", description: "薪资：15k-25k·14薪 " + desc }).salary).toBe("15k-25k·14薪")
    expect(mk({ title: "T", company: "Z", description: "实习补贴 200元/天，" + desc }).salary).toBe("200元/天")
    expect(mk({ title: "T", company: "Z", description: "年薪 30-50万，" + desc }).salary).toBe("30-50万")
  })
  it("drops placeholder salaries", () => {
    expect(mk({ title: "T", company: "Z", salary: "unavailable unavailable / unavailable" }).salary).toBe("")
  })
})

describe("dates", () => {
  it("understands day-first and month-first", () => {
    expect(normalizeDate("12/31/2026")).toBe("2026-12-31")
    expect(normalizeDate("31/12/2026")).toBe("2026-12-31")
    expect(normalizeDate("01.12.2026")).toBe("2026-12-01")
    expect(normalizeDate("2026-12-31T22:59:59Z")).toBe("2026-12-31")
  })
  it("drops impossible dates", () => {
    expect(normalizeDate("2026-31-12")).toBe("")
    expect(normalizeDate("31/31/2026")).toBe("")
  })
})

describe("duplicates", () => {
  const A = mk({ url: "https://www.linkedin.com/jobs/view/333/", title: "Analyst", company: "Acme" })
  it("tells different jobs apart by their link", () => {
    expect(findDuplicate([A], mk({ url: "https://www.linkedin.com/jobs/view/444/", title: "Analyst", company: "Acme" }))).toBeUndefined()
    expect(findDuplicate([mk({ url: "https://pl.indeed.com/viewjob?jk=aaa", title: "T", company: "C" })], mk({ url: "https://pl.indeed.com/viewjob?jk=bbb", title: "T", company: "C" }))).toBeUndefined()
  })
  it("knows the same job under different links", () => {
    expect(findDuplicate([mk({ url: "https://pl.indeed.com/viewjob?jk=aaa", title: "T", company: "C" })], mk({ url: "https://pl.indeed.com/jobs?q=x&vjk=aaa", title: "T", company: "C" }))).toBeDefined()
    expect(findDuplicate([{ ...A, url: "https://www.linkedin.com/jobs/view/999/" }], mk({ url: "https://www.linkedin.com/jobs/view/999/", title: "X", company: "Y" }))).toBeDefined()
  })
})

describe("merging and deleting", () => {
  const A = { ...mk({ url: "https://www.linkedin.com/jobs/view/1/", title: "A", company: "X" }), updatedAt: "2026-11-28T10:00:00Z" }
  const B = { ...mk({ url: "https://www.linkedin.com/jobs/view/2/", title: "B", company: "Y" }), updatedAt: "2026-11-01T00:00:00Z" }
  it("keeps both sides, whatever the timestamps say", () => {
    expect(mergeJobs([A], [B]).map((j) => j.title).sort()).toEqual(["A", "B"])
  })
  it("never loses a note, stars or 'checked'", () => {
    const mine = { ...A, note: "my note", interest: 5, status: "saved" as const }
    const newer = { ...A, id: "other", note: "", interest: 0, status: "inbox" as const, description: "short", updatedAt: "2027-01-01T00:00:00Z" }
    expect(mergeJobs([mine], [newer])[0]).toMatchObject({ note: "my note", interest: 5, status: "saved" })
  })
  it("doesn't bring deleted jobs back, but lets you grab them again later", () => {
    const marks = tombstonesFor([B], "2026-11-28T12:00:00Z")
    expect(mergeJobs([A], [A, B], mergeDeleted({}, marks)).map((j) => j.title)).toEqual(["A"])
    expect(isDeleted({ ...B, id: "new", updatedAt: "2026-11-29T00:00:00Z", capturedAt: "2026-11-29T00:00:00Z" }, marks)).toBe(false)
  })
})

describe("import", () => {
  const A = mk({ url: "https://www.linkedin.com/jobs/view/1/", title: "A", company: "X" })
  it("adds only new jobs and leaves yours untouched", () => {
    const mine = { ...A, note: "mine" }
    const fresh = onlyNew([mine], [{ ...A, note: "" }, mk({ url: "https://www.linkedin.com/jobs/view/2/", title: "B", company: "Y" })])
    expect(fresh.map((j) => j.title)).toEqual(["B"])
  })
  it("refuses other apps' files, broken files and files with no jobs", () => {
    expect(() => fromBackupText(JSON.stringify({ app: "other", jobs: [A] }))).toThrow()
    expect(() => fromBackupText("{not json")).toThrow()
    expect(() => fromBackupText(JSON.stringify({ app: "jd-collector", jobs: [{ title: { x: 1 } }] }))).toThrow()
  })
  it("counts a job that appears twice once, and cleans what comes in", () => {
    expect(fromBackupText(JSON.stringify(toBackup([A, { ...A }]))).jobs).toHaveLength(1)
    const e = fromBackupText(JSON.stringify({ app: "jd-collector", jobs: [{ id: "x", title: "Real", company: { evil: 1 }, url: "javascript:alert(1)", description: "d", interest: 99 }] })).jobs[0]
    expect(e).toMatchObject({ url: "", company: "", interest: 5 })
  })
})

describe("safety", () => {
  it("keeps only real web links", () => {
    expect(safeUrl("javascript:alert(1)")).toBe("")
    expect(safeUrl("data:text/html,x")).toBe("")
    expect(safeUrl("https://jobs.lever.co/x")).toBe("https://jobs.lever.co/x")
  })
  it("never lets a CSV cell run as a formula", () => {
    const csv = toCsv([mk({ url: "https://a.com/1", title: "=CMD|' /C calc'!A0", company: "+Evil" })])
    expect(csv).toContain(`"'=CMD`)
    expect(csv).toContain(`"'+Evil`)
  })
})

describe("pasting by hand", () => {
  it("says so when it's only a link", () => {
    expect(fromClipboard("", "https://example.com/job/1")).toEqual({ error: "pasteLinkOnly" })
  })
  it("says so when it's too short", () => {
    expect(fromClipboard("", "Hiring a designer")).toEqual({ error: "pasteTooShort" })
    expect(fromClipboard("", "招聘设计师")).toEqual({ error: "pasteTooShort" })
  })
  it("accepts a short real job, in English or Chinese", () => {
    expect(fromClipboard("", "Junior Analyst\nAcme · Warsaw\nWe need someone who knows Excel and SQL, English B2.")).not.toHaveProperty("error")
    expect(fromClipboard("", "数据分析实习生\n岗位职责：整理销售数据，做周报。要求：熟悉 Excel。")).not.toHaveProperty("error")
  })
})

describe("button version", () => {
  it("tells an old button from an old page", () => {
    expect(buttonStatus(GRAB_VERSION)).toBe("ok")
    expect(buttonStatus(GRAB_VERSION - 1)).toBe("old")
    expect(buttonStatus(undefined)).toBe("old") // the first buttons had no version
    expect(buttonStatus(GRAB_VERSION + 1)).toBe("page")
  })
})
