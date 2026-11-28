// Auto-save to a folder the user picks, via the File System Access API (Chrome, Edge, Opera, Brave).
// The folder handle is kept in IndexedDB so the app can write there again on later visits.
// Files written:  <folder>/jd-collector.json            (always the latest)
//                 <folder>/backups/jd-collector-YYYY-MM-DD.json  (one per day, last 30 kept)
import { type BackupFile, type Deleted, type Job, fromBackupText, toBackup } from "@/lib/jobs"

type Perm = "granted" | "prompt" | "denied"
type DirHandle = FileSystemDirectoryHandle & {
  queryPermission?: (d: { mode: "readwrite" }) => Promise<Perm>
  requestPermission?: (d: { mode: "readwrite" }) => Promise<Perm>
}

export const MAIN_FILE = "jd-collector.json"
const KEEP_DAYS = 30

export const folderSupported = typeof window !== "undefined" && "showDirectoryPicker" in window && window.isSecureContext

/* ---- tiny IndexedDB key-value store for the handle ---- */
function db(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("jd-collector", 1)
    req.onupgradeneeded = () => req.result.createObjectStore("kv")
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}
async function kvGet<T>(key: string): Promise<T | undefined> {
  const d = await db()
  return new Promise((resolve, reject) => {
    const r = d.transaction("kv").objectStore("kv").get(key)
    r.onsuccess = () => resolve(r.result as T | undefined)
    r.onerror = () => reject(r.error)
  })
}
async function kvSet(key: string, value: unknown): Promise<void> {
  const d = await db()
  return new Promise((resolve, reject) => {
    const tx = d.transaction("kv", "readwrite")
    tx.objectStore("kv").put(value, key)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

/* ---- public API ---- */
export async function pickFolder(): Promise<DirHandle> {
  const picker = (window as unknown as { showDirectoryPicker: (o: object) => Promise<DirHandle> }).showDirectoryPicker
  const handle = await picker({ id: "jd-collector", mode: "readwrite", startIn: "documents" })
  await kvSet("folder", handle)
  return handle
}

export async function savedFolder(): Promise<{ handle: DirHandle; permission: Perm } | null> {
  if (!folderSupported) return null
  try {
    const handle = await kvGet<DirHandle>("folder")
    if (!handle) return null
    const permission = handle.queryPermission ? await handle.queryPermission({ mode: "readwrite" }) : "granted"
    return { handle, permission }
  } catch {
    return null
  }
}

/** Must be called from a click: browsers only show the permission prompt after a user action. */
export async function reconnect(handle: DirHandle): Promise<boolean> {
  try {
    const p = handle.requestPermission ? await handle.requestPermission({ mode: "readwrite" }) : "granted"
    return p === "granted"
  } catch {
    return false
  }
}

async function writeFile(dir: FileSystemDirectoryHandle, name: string, text: string) {
  const fh = await dir.getFileHandle(name, { create: true })
  const w = await fh.createWritable()
  await w.write(text)
  await w.close()
}

export async function writeFolder(handle: DirHandle, jobs: Job[], savedAt: string, deleted: Deleted = {}): Promise<void> {
  const text = JSON.stringify(toBackup(jobs, savedAt, deleted), null, 2)
  await writeFile(handle, MAIN_FILE, text)
  const backups = await handle.getDirectoryHandle("backups", { create: true })
  await writeFile(backups, `jd-collector-${savedAt.slice(0, 10)}.json`, text)
  // keep the last KEEP_DAYS daily copies
  const names: string[] = []
  for await (const [name] of (backups as unknown as { entries: () => AsyncIterable<[string, FileSystemHandle]> }).entries()) {
    if (/^jd-collector-\d{4}-\d{2}-\d{2}\.json$/.test(name)) names.push(name)
  }
  names.sort()
  for (const old of names.slice(0, Math.max(0, names.length - KEEP_DAYS))) await backups.removeEntry(old)
}

export type FolderData = { jobs: Job[]; savedAt: string; deleted: Deleted }
export type FolderRead =
  | { status: "empty" }
  | { status: "ok"; data: FolderData }
  /** The main file is there but can't be read. A copy was kept as `keptAs`; `fallback` is the newest daily backup that could be read. */
  | { status: "unreadable"; keptAs: string; fallback: FolderData | null }

async function readText(dir: FileSystemDirectoryHandle, name: string): Promise<string | null> {
  try {
    return await (await (await dir.getFileHandle(name)).getFile()).text()
  } catch (e) {
    if ((e as DOMException)?.name === "NotFoundError") return null
    throw e
  }
}

/** Reads the folder. Never treats a damaged file as "no file": it is copied aside first, so nothing is overwritten unseen. */
export async function readFolder(handle: DirHandle): Promise<FolderRead> {
  const text = await readText(handle, MAIN_FILE)
  if (text === null) return { status: "empty" }
  try {
    return { status: "ok", data: fromBackupText(text) }
  } catch {
    const backups = await handle.getDirectoryHandle("backups", { create: true })
    const keptAs = `jd-collector-unreadable-${new Date().toISOString().replace(/[:.]/g, "-")}.json`
    await writeFile(backups, keptAs, text) // throws if it can't be kept, and then nothing is written
    const names: string[] = []
    for await (const [name] of (backups as unknown as { entries: () => AsyncIterable<[string, FileSystemHandle]> }).entries()) {
      if (/^jd-collector-\d{4}-\d{2}-\d{2}\.json$/.test(name)) names.push(name)
    }
    let fallback: FolderData | null = null
    for (const name of names.sort().reverse()) {
      try {
        fallback = fromBackupText((await readText(backups, name)) || "")
        break
      } catch {
        // try the day before
      }
    }
    return { status: "unreadable", keptAs: `backups/${keptAs}`, fallback }
  }
}

export type { BackupFile, DirHandle }
