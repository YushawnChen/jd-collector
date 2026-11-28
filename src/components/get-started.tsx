// The on-page "how it works": three pictures, a few words each, ticked off as you do them.
import type * as React from "react"
import { BookOpen, Check, X } from "lucide-react"

import { useI18n } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import { BookmarkletLink } from "@/components/bookmarklet"
import { GrabArt, InstallArt, PasteArt } from "@/components/illustrations"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

export const SAMPLE_TITLE = "Junior Product Analyst (practice job)"

/** What the bookmark reads when clicked on this page, so it can be practised right here. */
export const SAMPLE_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "JobPosting",
  title: SAMPLE_TITLE,
  hiringOrganization: { "@type": "Organization", name: "Example Company" },
  jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: "Warsaw", addressCountry: "Poland" } },
  employmentType: "INTERN",
  description:
    "<p>This is a practice job for trying JD Collector.</p><p><b>What you will do</b></p><ul><li>Look at how people use our app and turn it into clear ideas.</li><li>Work with designers and engineers to ship small improvements.</li></ul><p><b>What we are looking for</b></p><ul><li>Students in any year who are curious about products.</li><li>Good English (B2 or higher).</li></ul>",
})

function Step({ n, done, art, title, sub, children }: { n: number; done: boolean; art: React.ReactNode; title: string; sub?: string; children?: React.ReactNode }) {
  return (
    // Narrow screens: picture on the left, words on the right. Wide screens: three columns, picture on top.
    <li className="grid grid-cols-[minmax(0,10rem)_1fr] items-center gap-4 md:flex md:flex-col md:items-stretch md:gap-3">
      {art}
      <div className="flex items-start gap-2.5">
        <span
          className={cn(
            "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-medium tabular-nums transition-colors",
            done ? "bg-emerald-500 text-white" : "bg-primary text-primary-foreground",
          )}
        >
          {done ? <Check className="animate-in zoom-in size-3.5" /> : n}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1 pt-0.5">
          <span className="text-sm leading-snug font-medium text-pretty">{title}</span>
          {sub && <span className="text-muted-foreground text-xs text-pretty">{sub}</span>}
          {children}
        </div>
      </div>
    </li>
  )
}

export function GetStarted({
  installed,
  grabbed,
  tried,
  onInstalled,
  onOpenGuide,
  onHide,
}: {
  installed: boolean
  grabbed: boolean
  tried: boolean
  onInstalled: (el: HTMLElement) => void
  onOpenGuide: () => void
  onHide: () => void
}) {
  const { t } = useI18n()
  return (
    // No box around it: its left edge lines up with the title above and the paste bar below.
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-heading text-base font-semibold">{t("flowTitle")}</h3>
        <div className="-mr-2 flex gap-1">
          <Button variant="ghost" size="sm" onClick={onOpenGuide}>
            <BookOpen data-icon="inline-start" />
            {t("flowGuide")}
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={onHide} aria-label={t("startHide")}>
            <X />
          </Button>
        </div>
      </div>
      <ol className="grid gap-5 md:grid-cols-3 md:gap-6">
        <Step n={1} done={installed} art={<InstallArt />} title={t("flow1")} sub={installed ? t("flowDone") : t("start1NoBar")}>
          {!installed && (
            <div className="pt-1.5">
              <BookmarkletLink size="sm" onDroppedOutside={onInstalled} />
            </div>
          )}
        </Step>
        <Step n={2} done={tried || grabbed} art={<GrabArt />} title={t("flow2")} sub={tried || grabbed ? t("flowDone") : t("flow2Sub")}>
          {!tried && !grabbed && installed && (
            <Badge variant="secondary" className="w-fit">
              {t("flow2Try")}
            </Badge>
          )}
        </Step>
        <Step n={3} done={tried} art={<PasteArt />} title={t("flow3")} sub={tried ? t("flowDone") : t("flow3Sub")} />
      </ol>
    </section>
  )
}
