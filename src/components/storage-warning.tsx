// The "your jobs could be lost" notice. Clear and honest, but quiet: a neutral card,
// one amber icon, one sentence, one button. The header pill keeps saying it too.
import { Download, FolderOpen, TriangleAlert } from "lucide-react"

import { useI18n } from "@/lib/i18n"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export function StorageWarning({
  supported,
  hasJobs,
  onChooseFolder,
  onExport,
}: {
  /** Whether this browser can save to a folder at all. */
  supported: boolean
  hasJobs: boolean
  onChooseFolder: () => void
  onExport: () => void
}) {
  const { t } = useI18n()
  return (
    <Card size="sm" role="status">
      <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
          <TriangleAlert className="size-4" />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="text-sm font-medium">{t("warnTitle")}</p>
          <p className="text-muted-foreground text-sm text-pretty">{supported ? t("warnBody") : t("warnUnsupported")}</p>
        </div>
        {supported ? (
          <Button size="sm" variant="outline" className="shrink-0" onClick={onChooseFolder}>
            <FolderOpen data-icon="inline-start" />
            {t("chooseFolder")}
          </Button>
        ) : (
          hasJobs && (
            <Button size="sm" variant="outline" className="shrink-0" onClick={onExport}>
              <Download data-icon="inline-start" />
              {t("exportJson")}
            </Button>
          )
        )}
      </CardContent>
    </Card>
  )
}
