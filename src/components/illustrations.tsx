// Small looping pictures of each step, drawn with plain shapes so they work in light and dark mode
// and need no image files. Animations live in index.css (jdc-*), and stop for reduced motion.
import type * as React from "react"
import { BookmarkPlus, CircleCheck, FileJson, FileSpreadsheet, FileText, Folder, FolderCheck, Lock, MousePointer2, Star } from "lucide-react"

import { useI18n } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import { Kbd } from "@/components/ui/kbd"
import { LogoMark } from "@/components/logo"

// One calm backdrop for every picture; the misty-blue accent does the rest.
const CALM = "bg-muted/70 dark:bg-muted/30"
const TINTS = { sky: CALM, amber: CALM, emerald: CALM, violet: CALM, rose: CALM } as const

function Stage({ tint, className, children }: { tint: keyof typeof TINTS; className?: string; children: React.ReactNode }) {
  return (
    <div aria-hidden className={cn("relative aspect-[4/3] w-full overflow-hidden rounded-xl select-none", TINTS[tint], className)}>
      {children}
    </div>
  )
}

/** A tiny browser window with an address bar and a bookmarks bar. `bar` is extra stuff in the bookmarks bar. */
function Window({ url, bar, children }: { url: string; bar?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="bg-background ring-foreground/10 absolute inset-x-[7%] top-[9%] bottom-[7%] flex flex-col overflow-hidden rounded-lg shadow-md ring-1">
      <div className="flex h-[13%] shrink-0 items-center gap-[2.5%] px-[3%]">
        {["bg-red-400", "bg-amber-400", "bg-emerald-400"].map((c) => (
          <span key={c} className={cn("aspect-square h-[34%] shrink-0 rounded-full", c)} />
        ))}
        <span className="bg-muted text-muted-foreground ml-[3%] flex h-[62%] flex-1 items-center gap-1 truncate rounded-full px-2 text-[8px]">
          <Lock className="size-2 shrink-0" />
          {url}
        </span>
      </div>
      <div className="border-border flex h-[12%] shrink-0 items-center gap-[3%] border-y px-[3%] text-[8px]">
        <span className="text-muted-foreground flex items-center gap-0.5">
          <span className="size-1.5 rounded-full bg-sky-400" />
          <span className="bg-muted h-1 w-5 rounded-full" />
        </span>
        <span className="text-muted-foreground flex items-center gap-0.5">
          <span className="size-1.5 rounded-full bg-rose-400" />
          <span className="bg-muted h-1 w-4 rounded-full" />
        </span>
        {bar}
      </div>
      <div className="relative flex flex-1 flex-col gap-[4%] p-[5%]">{children}</div>
    </div>
  )
}

const Line = ({ w, strong }: { w: string; strong?: boolean }) => (
  <span className={cn("block h-1 shrink-0 rounded-full", strong ? "bg-foreground/60" : "bg-muted")} style={{ width: w }} />
)

const Chip = ({ className }: { className?: string }) => {
  const { t } = useI18n()
  return (
    <span className={cn("bg-primary text-primary-foreground inline-flex items-center gap-0.5 rounded-sm px-1.5 py-px text-[8px] leading-tight font-medium whitespace-nowrap", className)}>
      <BookmarkPlus className="size-2" />
      {t("grab")}
    </span>
  )
}

const Cursor = ({ className }: { className?: string }) => <MousePointer2 className={cn("fill-foreground text-background size-3.5 drop-shadow", className)} />

/** A job post as it looks on a careers site. */
function JobPage({ compact }: { compact?: boolean }) {
  return (
    <>
      <div className="flex items-center gap-1.5">
        <span className="flex size-4 shrink-0 items-center justify-center rounded bg-sky-500 text-[8px] font-bold text-white">A</span>
        <span className="flex min-w-0 flex-col">
          <span className="text-foreground truncate text-[9px] leading-tight font-semibold">Product Intern</span>
          <span className="text-muted-foreground truncate text-[7px] leading-tight">Acme · Warsaw · Hybrid</span>
        </span>
      </div>
      <Line w="92%" />
      <Line w="80%" />
      {!compact && <Line w="86%" />}
      <Line w="60%" />
    </>
  )
}

/** Step 1: the button travels from the page into the bookmarks bar. */
export function InstallArt({ className }: { className?: string }) {
  return (
    <Stage tint="sky" className={className}>
      <Window
        url="linkedin.com/jobs"
        bar={
          <span className="relative inline-flex">
            <Chip className="jdc-slot" />
            {/* Same box as the slot it lands in; the cursor hangs off it without changing its size. */}
            <span className="jdc-drag absolute inset-0 z-10">
              <Chip className="shadow-md" />
              <Cursor className="absolute -right-2.5 -bottom-2.5" />
            </span>
          </span>
        }
      >
        <JobPage />
      </Window>
    </Stage>
  )
}

/** Step 2: on a job page, click the bookmark, see "Copied". */
export function GrabArt({ className }: { className?: string }) {
  const { t } = useI18n()
  return (
    <Stage tint="amber" className={className}>
      <Window
        url="careers.acme.com/jobs/123"
        bar={
          <span className="relative inline-flex">
            <Chip className="jdc-press" />
            <Cursor className="jdc-tap absolute -right-2 -bottom-2.5" />
          </span>
        }
      >
        <JobPage />
        <span className="jdc-pop bg-background ring-foreground/10 absolute top-[6%] right-[4%] flex items-center gap-1 rounded-md px-1.5 py-1 text-[8px] font-medium shadow-lg ring-1">
          <CircleCheck className="text-primary size-2.5" />
          {t("artCopied")}
        </span>
      </Window>
    </Stage>
  )
}

/** Step 3: back here, press ⌘V, the job lands in the list. */
export function PasteArt({ className }: { className?: string }) {
  const { t } = useI18n()
  return (
    <Stage tint="emerald" className={className}>
      <Window url="JD Collector" bar={<Chip />}>
        <div className="flex items-center gap-1">
          <span className="bg-primary flex size-3 items-center justify-center rounded-sm">
            <LogoMark className="text-primary-foreground size-2" />
          </span>
          <span className="text-[8px] font-semibold">{t("appName")}</span>
        </div>
        <div className="border-primary/50 bg-primary/5 flex h-[30%] shrink-0 items-center justify-center gap-1 rounded-md border border-dashed">
          <Kbd className="jdc-key h-4 min-w-4 text-[9px] shadow-sm">⌘</Kbd>
          <Kbd className="jdc-key h-4 min-w-4 text-[9px] shadow-sm">V</Kbd>
        </div>
        <div className="jdc-row ring-border bg-background flex items-center gap-1.5 rounded-md p-1 shadow-sm ring-1">
          <span className="flex size-3.5 shrink-0 items-center justify-center rounded-sm bg-sky-500 text-[7px] font-bold text-white">A</span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-[8px] leading-tight font-semibold">Product Intern</span>
            <span className="text-muted-foreground truncate text-[7px] leading-tight">Acme · Warsaw</span>
          </span>
          <span className="rounded-full bg-emerald-500/15 px-1 text-[7px] text-emerald-700 dark:text-emerald-300">Internship</span>
        </div>
      </Window>
    </Stage>
  )
}

/** Step 4: a tidy list, out to a spreadsheet or any AI. */
export function ListArt({ className }: { className?: string }) {
  const rows = [
    { title: "Product Intern", co: "Acme", tag: "Warsaw", c: "bg-sky-500", stars: 5 },
    { title: "Data Analyst", co: "Northwind", tag: "Remote", c: "bg-amber-500", stars: 4 },
    { title: "UX Designer", co: "Globex", tag: "Berlin", c: "bg-emerald-500", stars: 3 },
  ]
  return (
    <Stage tint="violet" className={className}>
      <Window url="JD Collector" bar={<Chip />}>
        {rows.map((r) => (
          <div key={r.title} className="ring-border flex items-center gap-1.5 rounded-md p-1 ring-1">
            <span className={cn("flex size-3.5 shrink-0 items-center justify-center rounded-sm text-[7px] font-bold text-white", r.c)}>{r.co[0]}</span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-[8px] leading-tight font-semibold">{r.title}</span>
              <span className="text-muted-foreground truncate text-[7px] leading-tight">{r.co} · {r.tag}</span>
            </span>
            <span className="flex">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} className={cn("size-2", n <= r.stars ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30")} />
              ))}
            </span>
          </div>
        ))}
      </Window>
      <div className="bg-background ring-foreground/10 absolute right-[4%] bottom-[4%] flex flex-col gap-0.5 rounded-md p-1 text-[8px] font-medium shadow-lg ring-1">
        <span className="flex items-center gap-1 rounded-sm px-1 py-0.5">
          <FileSpreadsheet className="size-3 text-emerald-600" />
          CSV · Excel
        </span>
        <span className="bg-muted flex items-center gap-1 rounded-sm px-1 py-0.5">
          <FileJson className="size-3 text-violet-600" />
          JSON · AI
        </span>
      </div>
    </Stage>
  )
}

/** Step 5: a folder on your computer that keeps a copy. */
export function FolderArt({ className }: { className?: string }) {
  const { t } = useI18n()
  return (
    <Stage tint="rose" className={className}>
      <div className="bg-background ring-foreground/10 absolute inset-x-[7%] top-[9%] bottom-[7%] flex flex-col overflow-hidden rounded-lg shadow-md ring-1">
        <div className="flex h-[13%] shrink-0 items-center gap-[2.5%] px-[3%]">
          {["bg-red-400", "bg-amber-400", "bg-emerald-400"].map((c) => (
            <span key={c} className={cn("aspect-square h-[34%] shrink-0 rounded-full", c)} />
          ))}
          <span className="ml-[4%] flex items-center gap-1 text-[8px] font-semibold">
            <Folder className="size-2.5 text-sky-500" />
            Job hunt
          </span>
        </div>
        <div className="border-border flex flex-1 border-t">
          <div className="bg-muted/50 flex w-[28%] flex-col gap-1 p-[3%] text-[7px]">
            {["Desktop", "Documents", "Downloads"].map((f) => (
              <span key={f} className={cn("truncate rounded-sm px-1 py-0.5", f === "Documents" ? "bg-primary/15 text-foreground font-medium" : "text-muted-foreground")}>
                {f}
              </span>
            ))}
          </div>
          <div className="flex flex-1 flex-col gap-1 p-[4%] text-[8px]">
            <span className="flex items-center gap-1">
              <FileText className="size-3 text-violet-500" />
              <span className="flex-1 truncate font-mono">jd-collector.json</span>
              <span className="text-muted-foreground text-[7px]">{t("artJustNow")}</span>
            </span>
            <span className="flex items-center gap-1">
              <Folder className="size-3 text-sky-500" />
              <span className="flex-1 truncate font-mono">backups</span>
              <span className="text-muted-foreground text-[7px]">30</span>
            </span>
            <span className="mt-auto flex items-center gap-1 self-end rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[7px] font-medium text-emerald-700 dark:text-emerald-300">
              <FolderCheck className="size-2.5" />
              {t("artSaved")}
            </span>
          </div>
        </div>
      </div>
    </Stage>
  )
}
