// The full picture guide. Only opens when someone asks for it.
// Each step notices when you've done it and says so, but never blocks "Next":
// our checks can't be 100% sure (a page can't see the bookmarks bar, for example).
import * as React from "react"
import { CircleCheck, Download, FolderOpen, MousePointerClick } from "lucide-react"

import { type Key, PASTE_KEYS, useI18n } from "@/lib/i18n"
import { folderSupported } from "@/lib/folder"
import { cn } from "@/lib/utils"
import { BookmarkletLink } from "@/components/bookmarklet"
import { FolderArt, GrabArt, InstallArt, ListArt, PasteArt } from "@/components/illustrations"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Kbd, KbdGroup } from "@/components/ui/kbd"

const SLIDES = [
  { art: InstallArt, title: "g1Title", body: "g1Body" },
  { art: GrabArt, title: "g2Title", body: "g2Body" },
  { art: PasteArt, title: "g3Title", body: "g3Body" },
  { art: ListArt, title: "g4Title", body: "g4Body" },
  { art: FolderArt, title: "g5Title", body: "g5Body" },
] as const satisfies readonly { art: unknown; title: Key; body: Key }[]

function Done({ children }: { children: React.ReactNode }) {
  return (
    <span className="animate-in fade-in zoom-in-95 flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-300">
      <CircleCheck className="size-4" />
      {children}
    </span>
  )
}

function Hint({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-muted-foreground flex items-center gap-2 text-sm">
      <span className="relative flex size-2">
        <span className="bg-primary absolute inline-flex size-full animate-ping rounded-full opacity-60" />
        <span className="bg-primary relative inline-flex size-2 rounded-full" />
      </span>
      {children}
    </span>
  )
}

export function GuideDialog({
  open,
  onOpenChange,
  installed,
  grabbed,
  tried,
  folderName,
  onInstalled,
  onChooseFolder,
  onExport,
  hasJobs,
  updating = false,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  installed: boolean
  grabbed: boolean
  tried: boolean
  folderName: string | null
  onInstalled: (el: HTMLElement) => void
  onChooseFolder: () => void
  onExport: () => void
  hasJobs: boolean
  /** Opened from "your button is out of date": always offer the new button to drag, even if one is already in the bar. */
  updating?: boolean
}) {
  const { t } = useI18n()
  const [i, setI] = React.useState(0)
  React.useEffect(() => {
    if (open) setI(0)
  }, [open])
  const s = SLIDES[i]
  const Art = s.art
  const last = i === SLIDES.length - 1
  const done = [installed, grabbed || tried, tried, false, !!folderName]

  const action = (() => {
    switch (i) {
      case 0:
        if (updating)
          return (
            <span className="flex flex-col items-center gap-2">
              <BookmarkletLink onDroppedOutside={onInstalled} />
              <span className="text-muted-foreground text-center text-sm text-pretty">{t("g1Update")}</span>
            </span>
          )
        return installed ? <Done>{t("g1Done")}</Done> : <BookmarkletLink onDroppedOutside={onInstalled} />
      case 1:
        return done[1] ? <Done>{t("g2Done")}</Done> : <Hint><MousePointerClick className="size-4" />{t("g2Do")}</Hint>
      case 2:
        return tried ? (
          <Done>{t("g3Done")}</Done>
        ) : (
          <Hint>
            {t("g3Do").replace(/(⌘|Ctrl\+)V/, "")}
            <KbdGroup>{PASTE_KEYS.map((k) => <Kbd key={k}>{k}</Kbd>)}</KbdGroup>
          </Hint>
        )
      case 4:
        if (folderName) return <Done>{t("g5Done", { name: folderName })}</Done>
        return folderSupported ? (
          <Button onClick={onChooseFolder}>
            <FolderOpen data-icon="inline-start" />
            {t("chooseFolder")}
          </Button>
        ) : hasJobs ? (
          <Button variant="outline" onClick={onExport}>
            <Download data-icon="inline-start" />
            {t("exportJson")}
          </Button>
        ) : null
      default:
        return null
    }
  })()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* data-jdc-guide lets ⌘V work while this is open, so step 3 can be practised right here. */}
      <DialogContent className="gap-5 sm:max-w-lg" data-jdc-guide="">
        <Art key={i} className="animate-in fade-in" />
        <DialogHeader className="gap-2">
          <Badge variant="secondary" className="w-fit tabular-nums">{t("gStep", { a: i + 1, b: SLIDES.length })}</Badge>
          <DialogTitle className="text-xl">{t(s.title)}</DialogTitle>
          <DialogDescription className="min-h-10 text-base">{t(i === 4 && !folderSupported ? "g5BodyNoFolder" : s.body)}</DialogDescription>
        </DialogHeader>
        {/* Same height on every page, so the Next button never moves. */}
        <div className="flex h-10 items-center justify-center">{action}</div>
        <DialogFooter className="flex-row items-center sm:justify-between">
          <div className="mr-auto flex gap-1.5" role="tablist" aria-label={t("flowGuide")}>
            {SLIDES.map((sl, n) => (
              <button
                key={sl.title}
                role="tab"
                aria-selected={n === i}
                aria-label={String(n + 1)}
                onClick={() => setI(n)}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  n === i ? "bg-primary w-5" : done[n] ? "w-1.5 bg-emerald-500" : "bg-muted-foreground/30 w-1.5",
                )}
              />
            ))}
          </div>
          {i > 0 && (
            <Button variant="ghost" onClick={() => setI(i - 1)}>
              {t("gBack")}
            </Button>
          )}
          <Button className={cn(done[i] && "jdc-nudge")} onClick={() => (last ? onOpenChange(false) : setI(i + 1))}>
            {last ? t("gDone") : t("gNext")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
