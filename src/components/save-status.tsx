import { CircleAlert, Download, FolderCheck, FolderOpen, HardDrive, Loader2, RefreshCw } from "lucide-react"

import { type Key, useI18n } from "@/lib/i18n"
import { folderSupported } from "@/lib/folder"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export type FolderState = "none" | "ok" | "saving" | "error" | "reconnect"

/** Header pill that always says where the data is right now. */
export function SaveStatus({
  state,
  folderName,
  error,
  onRetry,
  onChoose,
  onReconnect,
  browserOk = true,
  onExport,
}: {
  state: FolderState
  folderName: string | null
  /** An i18n key (errGone, errLocked) or the browser's own message. */
  error?: string
  onRetry: () => void
  onChoose: () => void
  onReconnect: () => void
  /** False when the browser refused the last save (storage full, private window). */
  browserOk?: boolean
  onExport?: () => void
}) {
  const { t } = useI18n()
  const lost = !browserOk && state !== "ok" && state !== "saving"
  const label = lost ? t("saveNotSaved") : state === "ok" ? t("saveFolderOk", { name: folderName ?? "" })
      : state === "saving" ? t("saveFolderSaving")
        : state === "error" ? t("saveFolderError")
          : state === "reconnect" ? t("saveReconnect")
            : t("saveBrowserOnly")
  const Icon = state === "ok" ? FolderCheck : state === "saving" ? Loader2 : state === "none" ? HardDrive : CircleAlert
  // Only real problems are red. "Saved in this browser" is a fact, not an error.
  const warn = lost || state === "error" || state === "reconnect"

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant={warn ? "outline" : "ghost"} size="sm" aria-label={label} className={warn ? "text-destructive" : "text-muted-foreground font-normal"}>
          <Icon data-icon="inline-start" className={state === "saving" ? "animate-spin" : undefined} />
          <span className="hidden max-w-56 truncate sm:inline">{label}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel>{t("saveMenuTitle")}</DropdownMenuLabel>
        {lost && (
          <div className="text-destructive flex flex-col gap-1 px-2 pb-2 text-xs">
            <p>{t("notSavedBody")}</p>
          </div>
        )}
        {lost && onExport && (
          <DropdownMenuItem onSelect={onExport}>
            <Download />
            {t("exportJson")}
          </DropdownMenuItem>
        )}
        {state === "error" && !lost && (
          <div className="text-destructive flex flex-col gap-1 px-2 pb-2 text-xs">
            <p>{t("saveErrorBody")}</p>
            {error && <p className="text-muted-foreground">{error === "errGone" || error === "errLocked" ? t(error as Key) : t("errOther", { msg: error })}</p>}
          </div>
        )}
        <div className="text-muted-foreground flex flex-col gap-2 px-2 pb-2 text-xs">
          <p>• {t("saveMenuBrowser")}</p>
          <p>
            •{" "}
            {!folderSupported ? t("saveMenuUnsupported") : folderName ? t("saveMenuFolder", { name: folderName }) : t("saveMenuNoFolder")}
          </p>
        </div>
        {folderSupported && (
          <>
            <DropdownMenuSeparator />
            {state === "error" && (
              <DropdownMenuItem onSelect={onRetry}>
                <RefreshCw />
                {t("retry")}
              </DropdownMenuItem>
            )}
            {state === "reconnect" && (
              <DropdownMenuItem onSelect={onReconnect}>
                <RefreshCw />
                {t("reconnectButton")}
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onSelect={onChoose}>
              <FolderOpen />
              {folderName ? t("changeFolder") : t("chooseFolder")}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
