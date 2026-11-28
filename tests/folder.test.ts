// Saving to a folder must never overwrite something it couldn't read.
import { describe, expect, it } from "vitest"
import { readFolder, writeFolder } from "@/lib/folder"
import { toBackup, toJob, tombstonesFor } from "@/lib/jobs"

// Just enough of the browser's folder API, kept in memory.
class MemFile { constructor(public text: string) {} }
class MemDir {
  files = new Map<string, MemFile | MemDir>()
  async getFileHandle(name: string, o?: { create?: boolean }) {
    let f = this.files.get(name) as MemFile | undefined
    if (!f) {
      if (!o?.create) throw Object.assign(new Error("missing"), { name: "NotFoundError" })
      f = new MemFile(""); this.files.set(name, f)
    }
    const file = f
    return {
      getFile: async () => ({ text: async () => file.text }),
      createWritable: async () => { let buf = ""; return { write: async (t: string) => { buf += t }, close: async () => { file.text = buf } } },
    }
  }
  async getDirectoryHandle(name: string, o?: { create?: boolean }) {
    let d = this.files.get(name) as MemDir | undefined
    if (!d) {
      if (!o?.create) throw Object.assign(new Error("missing"), { name: "NotFoundError" })
      d = new MemDir(); this.files.set(name, d)
    }
    return d
  }
  async *entries() { for (const e of this.files) yield e }
  async removeEntry(name: string) { this.files.delete(name) }
}

const job = (n: number) => toJob({ url: `https://www.linkedin.com/jobs/view/${n}/`, title: `Job ${n}`, company: "Acme", description: "About the role. ".repeat(20), method: "jsonld" })

describe("folder", () => {
  it("treats a folder with no file as empty", async () => {
    expect((await readFolder(new MemDir() as never)).status).toBe("empty")
  })
  it("keeps a damaged file aside and offers the last good daily backup", async () => {
    const dir = new MemDir()
    const backups = await dir.getDirectoryHandle("backups", { create: true })
    backups.files.set("jd-collector-2026-11-20.json", new MemFile(JSON.stringify(toBackup([job(2)], "2026-11-20T00:00:00Z"))))
    dir.files.set("jd-collector.json", new MemFile('{"app":"jd-collector","jobs":[{"title":"tru'))
    const r = await readFolder(dir as never)
    expect(r.status).toBe("unreadable")
    if (r.status !== "unreadable") return
    expect(r.fallback?.jobs[0].title).toBe("Job 2")
    const kept = [...backups.files.keys()].find((n) => n.includes("unreadable"))!
    expect((backups.files.get(kept) as MemFile).text).toContain('"title":"tru')
  })
  it("writes deletions too, so an old copy can't bring jobs back", async () => {
    const dir = new MemDir()
    await writeFolder(dir as never, [job(1)], "2026-11-28T12:00:00Z", tombstonesFor([job(2)]))
    const r = await readFolder(dir as never)
    expect(r.status === "ok" && Object.keys(r.data.deleted).length).toBe(2)
  })
})
