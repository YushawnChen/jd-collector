// What this is and why you'd want it, for someone who just got the link. Shown until the first job is saved.
// Sites named in heroSites are ones the button was tried on; names only, no logos.
import { useI18n } from "@/lib/i18n"

export function Hero() {
  const { t } = useI18n()
  return (
    <section className="flex max-w-2xl flex-col gap-4 pt-4 pb-2">
      <div className="flex flex-col gap-3">
        <h2 className="font-heading text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-4xl">{t("heroTitle")}</h2>
        <p className="text-muted-foreground text-base text-pretty sm:text-lg">{t("heroBody")}</p>
      </div>
      <div className="text-muted-foreground flex flex-col gap-1 text-sm">
        <p className="text-pretty">{t("heroSites")}</p>
        <p>{t("heroMeta")}</p>
      </div>
      {/* Bookmark buttons need a desktop browser; say so on touch screens instead of letting people get stuck. */}
      <p className="text-foreground hidden w-fit rounded-lg bg-amber-500/10 px-3 py-2 text-sm pointer-coarse:block">{t("heroDesktop")}</p>
    </section>
  )
}
