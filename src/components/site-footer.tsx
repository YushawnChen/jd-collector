import { Coffee, ExternalLink, Heart, Mail, QrCode, Star } from "lucide-react"

import { ALIPAY_QR, AUTHOR, KOFI_URL, WECHAT_QR, REPO_URL } from "@/config"
import { useI18n } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia } from "@/components/ui/empty"
import { Separator } from "@/components/ui/separator"

// Both codes are cropped to the same square (see src/assets/support), so they always line up.
function QrCard({ title, scan, src, dot }: { title: string; scan: string; src: string; dot: string }) {
  const { t } = useI18n()
  return (
    <Card size="sm" className="gap-3">
      <CardHeader>
        <CardTitle className="flex items-center justify-center gap-2">
          <span className={cn("size-2.5 rounded-full", dot)} />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-2">
        {src ? (
          // Always on white, even in dark mode, so phones can scan it.
          <div className="w-full max-w-48 rounded-lg bg-white p-2 ring-1 ring-black/5">
            <img src={src} alt={title} className="aspect-square w-full" />
          </div>
        ) : (
          <Empty className="aspect-square w-full max-w-48 border p-4">
            <EmptyHeader>
              <EmptyMedia variant="icon"><QrCode /></EmptyMedia>
              <EmptyDescription>{t("supportSoon")}</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
        <span className="text-muted-foreground text-xs">{scan}</span>
      </CardContent>
    </Card>
  )
}

function SupportDialog() {
  const { t, lang } = useI18n()
  const qrs = [
    <QrCard key="w" title={t("supportWechat")} scan={t("supportScanWechat")} src={WECHAT_QR} dot="bg-[#07C160]" />,
    <QrCard key="a" title={t("supportAlipay")} scan={t("supportScanAlipay")} src={ALIPAY_QR} dot="bg-[#1677FF]" />,
  ]
  // Shown only once a Ko-fi page is set in config.ts.
  const kofi = KOFI_URL ? (
    <Button key="k" variant="outline" className="w-full" asChild>
      <a href={KOFI_URL} target="_blank" rel="noopener noreferrer">
        <Coffee data-icon="inline-start" />
        {t("supportKofi")}
        <ExternalLink data-icon="inline-end" />
      </a>
    </Button>
  ) : null
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className={FOOTER_LINK}>
          <Heart data-icon="inline-start" />
          {t("support")}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("supportTitle")}</DialogTitle>
          <DialogDescription>{t("supportBody")}</DialogDescription>
        </DialogHeader>
        {/* Chinese readers mostly pay by QR code, everyone else by card or PayPal. */}
        {lang === "zh" ? (
          <>
            <div className="grid grid-cols-2 gap-3">{qrs}</div>
            {kofi}
          </>
        ) : (
          <>
            {kofi}
            <div className="grid grid-cols-2 gap-3">{qrs}</div>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

const FOOTER_LINK =
  "text-muted-foreground hover:text-foreground aria-expanded:text-muted-foreground text-sm font-normal hover:bg-transparent aria-expanded:bg-transparent dark:hover:bg-transparent"

export function SiteFooter() {
  const { t } = useI18n()
  return (
    <footer className="flex flex-col gap-4">
      <Separator />
      {/* The links are ghost buttons; they pull out by their padding so their icons and text sit on the page edges. */}
      <div className="text-muted-foreground flex flex-col gap-3 text-sm md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-0.5">
          <span>{t("madeBy", { name: AUTHOR.name })}</span>
          <span className="text-muted-foreground/70 text-xs">{t("notAffiliated")}</span>
        </div>
        <div className="-ml-1.5 flex flex-wrap items-center gap-1 md:-mr-2.5 md:ml-0">
          <Button variant="ghost" size="sm" className={FOOTER_LINK} asChild>
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
              <Star data-icon="inline-start" />
              {t("starFooter")}
            </a>
          </Button>
          <Button variant="ghost" size="sm" className={FOOTER_LINK} asChild>
            <a href={`mailto:${AUTHOR.email}?subject=${encodeURIComponent("JD Collector feedback")}`} title={AUTHOR.email}>
              <Mail data-icon="inline-start" />
              {t("contactEmail")}
            </a>
          </Button>
          <SupportDialog />
        </div>
      </div>
    </footer>
  )
}
