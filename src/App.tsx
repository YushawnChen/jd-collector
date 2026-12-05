import * as React from "react"
import { LogoMark } from "@/components/logo"
import { CircleHelp, Download, FileJson, FileSpreadsheet, HardDriveDownload, RefreshCw, Upload } from "lucide-react"
import { toast } from "sonner"

import { useI18n } from "@/lib/i18n"
import {
  type Job,
  type Status,
  download,
  findDuplicate,
  GRAB_VERSION,
  buttonStatus,
  loadDeleted,
  mergeDeleted,
  onlyNew,
  saveDeleted,
  tombstonesFor,
  fromBackupText,
  fromClipboard,
  jobKeyFor,
  keyHasLink,
  loadJobs,
  loadMeta,
  mergeJobs,
  saveJobs,
  safeUrl,
  saveMeta,
  sourceFromUrl,
  STORAGE_KEYS,
  toBackup,
  toCsv,
  toJob,
} from "@/lib/jobs"
import { type DirHandle, folderSupported, pickFolder, readFolder, reconnect, savedFolder, writeFolder } from "@/lib/folder"
import { JobsTable } from "@/components/jobs-table"
import { JobDrawer } from "@/components/job-drawer"
import { GetStarted, SAMPLE_LD, SAMPLE_TITLE } from "@/components/get-started"
import { GuideDialog } from "@/components/guide-dialog"
import { SiteFooter } from "@/components/site-footer"
import { StorageWarning } from "@/components/storage-warning"
import { Hero } from "@/components/hero"
import { REPO_URL } from "@/config"
import { celebrate } from "@/lib/celebrate"
import { PasteZone } from "@/components/paste-zone"
import { type FolderState, SaveStatus } from "@/components/save-status"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Toaster } from "@/components/ui/sonner"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

const today = () => new Date().toISOString().slice(0, 10)

export default function App() {
  const { t, lang, setLang } = useI18n()
  const initial = React.useMemo(loadJobs, [])
  const [jobs, setJobs] = React.useState<Job[]>(initial.jobs)
  const [storageOk, setStorageOk] = React.useState(initial.ok)
  const [meta, setMeta] = React.useState(loadMeta)
  const [segment, setSegment] = React.useState<Status | "all">("inbox")
  const [openId, setOpenId] = React.useState<string | null>(null)
  const [forceGuide, setForceGuide] = React.useState(false)
  const [guideOpen, setGuideOpen] = React.useState(false)
  // Opened from "your button is out of date": the guide then offers the new button to drag.
  const [guideUpdate, setGuideUpdate] = React.useState(false)
  const openUpdateGuide = React.useCallback(() => {
    setGuideUpdate(true)
    setGuideOpen(true)
  }, [])
  // The bookmark was clicked on this page (it announces itself), so the guide can tick that step.
  const [grabbed, setGrabbed] = React.useState(false)
  React.useEffect(() => {
    const on = () => setGrabbed(true)
    window.addEventListener("jdc:grabbed", on)
    return () => window.removeEventListener("jdc:grabbed", on)
  }, [])
  const [folder, setFolder] = React.useState<DirHandle | null>(null)
  const [folderState, setFolderState] = React.useState<FolderState>("none")
  const [folderError, setFolderError] = React.useState("")
  const fileRef = React.useRef<HTMLInputElement>(null)
  const jobsRef = React.useRef(jobs)
  jobsRef.current = jobs
  const metaRef = React.useRef(meta)
  const deletedRef = React.useRef(loadDeleted())
  // Phones and tablets: no bookmarks bar, so the desktop setup steps are skipped and pasting comes first.
  const coarse = React.useMemo(() => typeof window !== "undefined" && !!window.matchMedia?.("(pointer: coarse)").matches, [])
  metaRef.current = meta
  const folderRef = React.useRef<DirHandle | null>(null)
  folderRef.current = folder
  const pending = React.useRef<number | null>(null)

  const updateMeta = React.useCallback((patch: Partial<typeof meta>) => {
    const next = { ...metaRef.current, ...patch }
    metaRef.current = next
    setMeta(next)
    saveMeta(next)
  }, [])

  /* ---------------- saving ---------------- */
  // Writes run one at a time (two overlapping writes to the same file can fail), with two quiet retries.
  const writing = React.useRef<Promise<void>>(Promise.resolve())
  const flushToFolder = React.useCallback(() => {
    pending.current = null
    const run = async () => {
      const h = folderRef.current
      if (!h) return
      setFolderState("saving")
      for (let attempt = 0; ; attempt++) {
        try {
          await writeFolder(h, jobsRef.current, metaRef.current.savedAt || new Date().toISOString(), deletedRef.current)
          setFolderState("ok")
          setFolderError("")
          return
        } catch (e) {
          const name = (e as DOMException)?.name || "Error"
          console.error("JD Collector: folder save failed", e)
          if (name === "NotAllowedError" || name === "SecurityError") return void setFolderState("reconnect")
          if (attempt < 2 && name !== "NotFoundError") {
            await new Promise((r) => setTimeout(r, 700 * (attempt + 1)))
            continue
          }
          setFolderError(
            name === "NotFoundError" ? "errGone"
              : /NoModificationAllowed|InvalidState|InvalidModification/.test(name) ? "errLocked"
                : `${name}: ${(e as Error)?.message || ""}`,
          )
          return void setFolderState("error")
        }
      }
    }
    writing.current = writing.current.then(run, run)
    return writing.current
  }, [])

  const scheduleFolderWrite = React.useCallback(() => {
    if (!folderRef.current) return
    if (pending.current) window.clearTimeout(pending.current)
    pending.current = window.setTimeout(() => void flushToFolder(), 500)
  }, [flushToFolder])

  const exportRef = React.useRef<() => void>(() => {})
  /** Saves the list. Returns false when the change is kept nowhere (browser storage refused it and no folder is connected). */
  const commit = React.useCallback(
    (next: Job[], changes = 1): boolean => {
      jobsRef.current = next
      setJobs(next)
      const ok = saveJobs(next)
      setStorageOk(ok)
      updateMeta({ savedAt: new Date().toISOString(), changesSinceExport: metaRef.current.changesSinceExport + changes })
      scheduleFolderWrite()
      if (!ok && !folderRef.current) toast.error(t("notSaved"), { description: t("notSavedBody"), duration: 15000, action: { label: t("exportJson"), onClick: () => exportRef.current() } })
      return ok || !!folderRef.current
    },
    [scheduleFolderWrite, updateMeta, t],
  )

  /**
   * Brings in what's in the folder without ever dropping anything.
   * The folder is only written to after it was read successfully: if reading fails, nothing is overwritten.
   */
  const syncFromFolder = React.useCallback(
    async (h: DirHandle) => {
      folderRef.current = null
      let read
      try {
        read = await readFolder(h)
      } catch (e) {
        console.error("JD Collector: couldn't read the folder", e)
        setFolderError(`${(e as DOMException)?.name || "Error"}: ${(e as Error)?.message || ""}`)
        setFolderState("error")
        toast.error(t("folderReadFailed"))
        return
      }
      folderRef.current = h
      if (read.status === "unreadable") toast.warning(t("folderUnreadable", { file: read.keptAs }), { duration: 20000 })
      const data = read.status === "ok" ? read.data : read.status === "unreadable" ? read.fallback : null
      if (data) {
        // Never trust timestamps to pick a side: keep the union, and respect deletions made on either side.
        const deleted = mergeDeleted(deletedRef.current, data.deleted)
        deletedRef.current = deleted
        saveDeleted(deleted)
        const local = jobsRef.current
        const merged = mergeJobs(local, data.jobs, deleted)
        const added = merged.filter((j) => !local.some((l) => l.id === j.id)).length
        if (added > 0) toast.success(t("restored", { n: added }))
        commit(merged, 0)
      }
      await flushToFolder()
    },
    [commit, flushToFolder, t],
  )

  // The last grab came from an older button: say so as soon as the page opens, not only at the next paste.
  React.useEffect(() => {
    if (buttonStatus(metaRef.current.grabV ?? GRAB_VERSION) !== "old") return
    const id = window.setTimeout(() => toast.warning(t("oldButtonOpen"), { description: t("oldButtonOpenBody"), duration: 20000, action: { label: t("oldButtonAction"), onClick: openUpdateGuide } }), 1200)
    return () => window.clearTimeout(id)
    // run once on start
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  React.useEffect(() => {
    void navigator.storage?.persist?.()
    void (async () => {
      const saved = await savedFolder()
      if (!saved) return
      setFolder(saved.handle)
      if (saved.permission === "granted") {
        setFolderState("ok")
        await syncFromFolder(saved.handle)
      } else setFolderState("reconnect")
    })()
    // run once on start
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Several JD Collector tabs open? Keep them in step, so an older tab never saves over newer jobs.
  React.useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEYS.jobs) {
        const next = loadJobs().jobs
        jobsRef.current = next
        setJobs(next)
      } else if (e.key === STORAGE_KEYS.deleted) {
        deletedRef.current = loadDeleted()
      } else if (e.key === STORAGE_KEYS.meta) {
        const next = loadMeta()
        metaRef.current = next
        setMeta(next)
      }
    }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [])

  React.useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (pending.current) {
        void flushToFolder()
        e.preventDefault()
      }
    }
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [flushToFolder])

  const chooseFolder = React.useCallback(async () => {
    try {
      const h = await pickFolder()
      setFolder(h)
      setFolderState("ok")
      updateMeta({ folderName: h.name })
      await syncFromFolder(h)
      toast.success(t("folderChosen", { name: h.name }))
      return true
    } catch (e) {
      if ((e as Error)?.name !== "AbortError") toast.error(t("folderFailed"))
      return false
    }
  }, [syncFromFolder, t, updateMeta])

  const reconnectFolder = React.useCallback(async () => {
    if (!folder) return
    if (await reconnect(folder)) {
      setFolderState("ok")
      await syncFromFolder(folder)
    }
  }, [folder, syncFromFolder])

  /* ---------------- capture ---------------- */
  const capture = React.useCallback(
    (html: string, plain: string) => {
      const parsed = fromClipboard(html, plain)
      if ("error" in parsed) return void toast.error(t(parsed.error))
      // Practising on this page: celebrate, don't keep the fake job.
      if ((parsed.title || "").includes(SAMPLE_TITLE)) {
        updateMeta({ installed: true, tried: true })
        setForceGuide(false)
        celebrate(null, true)
        return void toast.success(t("yayPractice"))
      }
      const grabbedJob = !!parsed.method && parsed.method !== "text"
      const firstGrab = !metaRef.current.tried && grabbedJob
      // Older button: save the job anyway, then suggest dragging the new one.
      // Newer button: this tab is an old copy of the page (left open since before an update), so suggest a refresh.
      const status = grabbedJob ? buttonStatus(parsed.v) : "ok"
      if (grabbedJob) updateMeta({ grabV: Number(parsed.v) || 1 })
      const nudge = () => {
        if (status === "old") window.setTimeout(() => toast.warning(t("oldButton"), { description: t("oldButtonBody"), duration: 15000, action: { label: t("oldButtonAction"), onClick: openUpdateGuide } }), 800)
        if (status === "page") window.setTimeout(() => toast.warning(t("oldPage"), { description: t("oldPageBody"), duration: 15000, action: { label: t("oldPageAction"), onClick: () => window.location.reload() } }), 800)
      }
      const job = toJob(parsed)
      const dup = findDuplicate(jobsRef.current, job)
      if (dup) {
        toast.info(t("duplicate", { title: dup.title }), { action: { label: t("duplicateAction"), onClick: () => setOpenId(dup.id) } })
        return void nudge()
      }
      if (!commit([job, ...jobsRef.current])) return
      setSegment("inbox")
      if (firstGrab) {
        updateMeta({ installed: true, tried: true })
        setForceGuide(false)
        celebrate(null, true)
        toast.success(t("yayFirst"))
      }
      toast.success(t("added", { title: job.title || t("noTitle") }), {
        description: [job.company, job.location].filter(Boolean).join(" · "),
        action: { label: t("addedAction"), onClick: () => setOpenId(job.id) },
      })
      nudge()
      // Once it has proved useful (5 saved jobs), ask for a star, once, and never again.
      if (jobsRef.current.length >= 5 && !metaRef.current.starAsked) {
        updateMeta({ starAsked: true })
        window.setTimeout(() => toast(t("starAsk"), { description: t("starAskBody"), duration: 12000, action: { label: t("starAction"), onClick: () => window.open(REPO_URL, "_blank", "noopener,noreferrer") } }), 1500)
      }
    },
    [commit, openUpdateGuide, t, updateMeta],
  )

  const guideUpdateRef = React.useRef(guideUpdate)
  guideUpdateRef.current = guideUpdate
  const onInstalled = React.useCallback(
    (el: HTMLElement) => {
      // Dragged up while an old button is still in use: that is the update, so it gets the same celebration.
      const wasInstalled = metaRef.current.installed
      const updating = guideUpdateRef.current || buttonStatus(metaRef.current.grabV ?? GRAB_VERSION) === "old"
      if (wasInstalled && !updating) return
      updateMeta({ installed: true, grabV: GRAB_VERSION })
      setGuideUpdate(false)
      celebrate(el)
      toast.success(t(wasInstalled ? "yayUpdated" : "yayInstalled"))
    },
    [t, updateMeta],
  )

  React.useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const target = e.target instanceof Element ? e.target : null
      if (target && (target.closest("input, textarea, [contenteditable=true]") || target.closest("[role=dialog]:not([data-jdc-guide])"))) return
      e.preventDefault()
      capture(e.clipboardData?.getData("text/html") ?? "", e.clipboardData?.getData("text/plain") ?? "")
    }
    document.addEventListener("paste", onPaste)
    return () => document.removeEventListener("paste", onPaste)
  }, [capture])

  /* ---------------- edits ---------------- */
  const setStatus = React.useCallback(
    (ids: string[], status: Status) => {
      if (!ids.length) return
      const now = new Date().toISOString()
      const before = new Map(jobsRef.current.filter((j) => ids.includes(j.id)).map((j) => [j.id, j]))
      if (!commit(jobsRef.current.map((j) => (ids.includes(j.id) ? { ...j, status, updatedAt: now } : j)), ids.length)) return
      // Every bulk change can be taken back.
      const undo = () => commit(jobsRef.current.map((j) => before.get(j.id) ?? j), ids.length)
      toast.success(status === "saved" ? t("savedN", { n: ids.length }) : t("movedN", { n: ids.length }), { action: { label: t("undo"), onClick: undo } })
    },
    [commit, t],
  )

  const remove = React.useCallback(
    (ids: string[]) => {
      const removed = jobsRef.current.filter((j) => ids.includes(j.id))
      const marks = tombstonesFor(removed)
      deletedRef.current = mergeDeleted(deletedRef.current, marks)
      saveDeleted(deletedRef.current)
      commit(jobsRef.current.filter((j) => !ids.includes(j.id)), ids.length)
      const undo = () => {
        const d = { ...deletedRef.current }
        for (const k of Object.keys(marks)) delete d[k]
        deletedRef.current = d
        saveDeleted(d)
        commit(mergeJobs(removed, jobsRef.current, d))
      }
      toast(t("removed", { n: ids.length }), { action: { label: t("undo"), onClick: undo } })
    },
    [commit, t],
  )

  /** Returns the other job if this edit would give two jobs the same link (then nothing is saved). */
  const saveOne = (edited: Job): Job | null => {
    // The link may have been edited: its key follows it, so duplicates are judged on the real link.
    const url = safeUrl(edited.url)
    const job = { ...edited, url, jobKey: jobKeyFor(url, edited.title, edited.company), source: sourceFromUrl(url) || edited.source }
    const dup = findDuplicate(jobsRef.current, job, job.id)
    if (dup && keyHasLink(job.jobKey)) return dup
    if (commit(jobsRef.current.map((j) => (j.id === job.id ? job : j)))) toast.success(t("savedOne", { title: job.title }))
    return null
  }

  /* ---------------- export / import ---------------- */
  // Reads the live list (not this render's copy), so a job that just failed to save is in the file too.
  const exportJson = () => {
    const all = jobsRef.current
    download(`jd-collector-${today()}.json`, JSON.stringify(toBackup(all), null, 2), "application/json")
    updateMeta({ changesSinceExport: 0 })
    toast.success(t("exported", { n: all.length }))
  }
  exportRef.current = exportJson

  const exportCsv = () => {
    download(`jd-collector-${today()}.csv`, toCsv(jobs), "text/csv;charset=utf-8")
    updateMeta({ changesSinceExport: 0 })
    toast.success(t("exported", { n: jobs.length }))
  }
  const importJson = (file: File) => {
    // A real backup is a few MB at most; refuse giant files instead of freezing the page.
    if (file.size > 25 * 1024 * 1024) return void toast.error(t("importTooBig"))
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const { jobs: incoming } = fromBackupText(String(reader.result))
        const fresh = onlyNew(jobsRef.current, incoming)
        const added = fresh.length
        if (added && !commit([...fresh, ...jobsRef.current], added)) return
        toast.success(t("imported", { n: added }), {
          description: incoming.length - added > 0 ? t("importedSkipped", { n: incoming.length - added }) : undefined,
        })
      } catch {
        toast.error(t("importFailed"))
      }
    }
    reader.readAsText(file)
  }

  const openJobObj = jobs.find((j) => j.id === openId) ?? null
  const folderName = folder?.name ?? null
  const showGuide = forceGuide || (!meta.guideHidden && !(meta.installed && meta.tried))

  return (
    <div className="bg-background min-h-svh" data-jdc-practice="">
      {/* A practice job: clicking the bookmark on this page grabs it, so the flow can be tried right here. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: SAMPLE_LD.replace(/</g, "\\u003c") }} />
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-8 sm:px-6">
        <header className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between md:gap-4">
          <div className="flex max-w-xl flex-col gap-1">
            <h1 className="font-heading flex items-center gap-2.5 text-2xl font-semibold tracking-tight">
              <span className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-lg shadow-sm">
                <LogoMark className="size-4.5" />
              </span>
              {t("appName")}
            </h1>
            {jobs.length > 0 && <p className="text-muted-foreground text-sm">{t("tagline")}</p>}
          </div>
          {/* Under the logo on narrow screens; the first button pulls back so its icon sits on the left edge. */}
          <div className="-ml-2.5 flex flex-wrap items-center gap-1.5 md:ml-0">
            {jobs.length > 0 && <SaveStatus state={folderState} folderName={folderName} error={folderError} onRetry={() => void flushToFolder()} onChoose={() => void chooseFolder()} onReconnect={() => void reconnectFolder()} browserOk={storageOk} onExport={exportJson} />}
            <ToggleGroup type="single" variant="outline" size="sm" spacing={0} value={lang} onValueChange={(v) => v && setLang(v as "en" | "zh")} aria-label={t("langLabel")}>
              <ToggleGroupItem value="en">EN</ToggleGroupItem>
              <ToggleGroupItem value="zh">中文</ToggleGroupItem>
            </ToggleGroup>
            <Button variant="ghost" size="sm" onClick={() => setGuideOpen(true)} aria-label={t("help")}>
              <CircleHelp data-icon="inline-start" />
              <span className="hidden sm:inline">{t("help")}</span>
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" variant="outline">
                  <Download data-icon="inline-start" />
                  {t("export")}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel>{t("exportCount", { n: jobs.length })}</DropdownMenuLabel>
                <DropdownMenuItem onSelect={exportCsv} disabled={!jobs.length}>
                  <FileSpreadsheet />
                  <div className="flex flex-col">
                    <span>{t("exportCsv")}</span>
                    <span className="text-muted-foreground text-xs">{t("exportCsvHint")}</span>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={exportJson} disabled={!jobs.length}>
                  <FileJson />
                  <div className="flex flex-col">
                    <span>{t("exportJson")}</span>
                    <span className="text-muted-foreground text-xs">{t("exportJsonHint")}</span>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => fileRef.current?.click()}>
                  <Upload />
                  {t("importBackup")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <input
              ref={fileRef}
              type="file"
              accept=".json,application/json"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) importJson(f)
                e.target.value = ""
              }}
            />
          </div>
        </header>

        {!storageOk && (
          <Alert variant="destructive">
            <HardDriveDownload />
            <AlertTitle>{t("storageBlocked")}</AlertTitle>
            <AlertDescription className="flex flex-col items-start gap-2">
              {t("notSavedBody")}
              <Button size="sm" variant="outline" onClick={exportJson}>
                <Download data-icon="inline-start" />
                {t("exportJson")}
              </Button>
            </AlertDescription>
          </Alert>
        )}
        {folderState === "reconnect" && (
          <Alert>
            <RefreshCw />
            <AlertTitle>{t("reconnectTitle")}</AlertTitle>
            <AlertDescription>{t("reconnectBody")}</AlertDescription>
            <AlertAction>
              <Button size="sm" onClick={() => void reconnectFolder()}>{t("reconnectButton")}</Button>
            </AlertAction>
          </Alert>
        )}
        {/* First visit: say what this is, then how to set it up. */}
        {jobs.length === 0 && <Hero />}
        {showGuide && !coarse && (
          <GetStarted
            installed={meta.installed}
            grabbed={grabbed}
            tried={meta.tried}
            onInstalled={onInstalled}
            onOpenGuide={() => setGuideOpen(true)}
            onHide={() => {
              updateMeta({ guideHidden: true })
              setForceGuide(false)
            }}
          />
        )}

        {/* Once there's something to lose, say how to keep it safe. */}
        {jobs.length > 0 && (!folderSupported || folderState === "none") && (
          <StorageWarning supported={folderSupported} hasJobs onChooseFolder={() => void chooseFolder()} onExport={exportJson} />
        )}

        <PasteZone onPaste={capture} onDenied={() => toast.error(t("pasteClipboardDenied"))} onInstalled={onInstalled} showButton={!showGuide && !coarse} />

        {jobs.length > 0 && (
          <JobsTable jobs={jobs} segment={segment} onSegmentChange={setSegment} onOpen={(j) => setOpenId(j.id)} onSetStatus={setStatus} onRemove={remove} />
        )}

        <SiteFooter />
      </main>

      <JobDrawer job={openJobObj} open={!!openJobObj} onOpenChange={(o) => !o && setOpenId(null)} onSave={saveOne} onRemove={(id) => remove([id])} onOpenOther={(id) => setOpenId(id)} />
      <GuideDialog
        open={guideOpen}
        onOpenChange={(o) => {
          setGuideOpen(o)
          if (!o) setGuideUpdate(false)
        }}
        updating={guideUpdate}
        installed={meta.installed}
        grabbed={grabbed}
        tried={meta.tried}
        folderName={folderState === "ok" || folderState === "saving" ? folderName : null}
        onInstalled={onInstalled}
        onChooseFolder={() => void chooseFolder()}
        onExport={exportJson}
        hasJobs={jobs.length > 0}
      />
      <Toaster position="top-center" richColors />
    </div>
  )
}
