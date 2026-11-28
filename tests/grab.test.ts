// @vitest-environment happy-dom
// Runs the real Grab JD script on saved, anonymized copies of real job pages (tests/fixtures),
// then passes the result through the app, exactly like a paste would.
import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { type Captured, GRAB_VERSION, toJob } from "@/lib/jobs"

const code = fs.readFileSync(path.resolve(__dirname, "../src/bookmarklet/grab.js"), "utf8")

function grab(fixture: string, url: string): Captured & { fail?: string; pageLanguages?: unknown } {
  const w = window as unknown as { happyDOM: { setURL: (u: string) => void }; __jdc?: unknown }
  w.happyDOM.setURL(url)
  document.open()
  document.write(fs.readFileSync(path.resolve(__dirname, "fixtures", fixture), "utf8"))
  document.close()
  delete w.__jdc
  new Function(code)()
  return w.__jdc as Captured
}

describe("Grab JD on real page shapes", () => {
  it("stamps its version", () => {
    expect(grab("justjoin.html", "https://justjoin.it/job-offer/example-devops").v).toBe(GRAB_VERSION)
  })

  it("Feishu Recruiting", () => {
    const p = grab("feishu.html", "https://example.jobs.feishu.cn/campus/position/7712735393079216435/detail")
    expect(p).toMatchObject({ title: "数据分析实习生", company: "示例科技（上海）有限公司", location: "上海", method: "site" })
    expect(p.description).toContain("岗位职责")
    expect(p.description).not.toMatch(/^--$/m)
    const j = toJob(p)
    expect(j.employmentType).toBe("internship")
    expect(j.languages.find((l) => l.name === "English")?.need).toBe("required")
    expect(j.languages.find((l) => l.name === "Japanese")?.need).toBe("nice")
  })

  it("Moka", () => {
    const p = grab("moka.html", "https://app.mokahr.com/apply/example/4077#/job/e34f1155")
    expect(p).toMatchObject({ title: "产品经理", company: "示例游戏", location: "上海市·浦东新区", postedAt: "2026-11-26", method: "site" })
    const j = toJob(p)
    expect(j.salary).toBe("15k-25k·14薪")
    expect(j.workMode).toBe("hybrid")
  })

  it("Indeed", () => {
    const p = grab("indeed.html", "https://pl.indeed.com/viewjob?jk=fd86a63c79fde68f")
    expect(p).toMatchObject({ title: "Operations Intern", company: "Example Bank", location: "Warszawa, mazowieckie", method: "site" })
    expect(p.description).toContain("About the program")
  })

  it("Just Join IT: the deadline people see, and language levels", () => {
    const p = grab("justjoin.html", "https://justjoin.it/job-offer/example-devops")
    expect(p.method).toBe("jsonld")
    const j = toJob(p)
    expect(j.deadline).toBe("2026-12-01")
    expect(j.languages).toEqual(expect.arrayContaining([
      { name: "Polish", need: "required", detail: "C2" },
      { name: "English", need: "required", detail: "B2" },
    ]))
  })

  it("a plain Chinese careers page (no known layout)", () => {
    const p = grab("generic-zh.html", "https://careers.example.cn/jobs/42")
    expect(p.method).toBe("generic")
    expect(p.description).toContain("任职要求")
    const j = toJob(p)
    expect(j.employmentType).toBe("internship")
    expect(j.salary).toBe("200元/天")
  })

  it("LinkedIn with the full description already open (copied in the same click)", () => {
    const p = grab("linkedin.html", "https://www.linkedin.com/jobs/view/4494902872/")
    expect(p).toMatchObject({ title: "Product Analyst", company: "Example Corp", method: "linkedin" })
    expect(p.description).toContain("Product Analyst to turn product data into decisions")
  })
})
