import * as React from "react"
import { ClipboardPaste } from "lucide-react"

import { useI18n } from "@/lib/i18n"
import { BookmarkletLink } from "@/components/bookmarklet"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"

export type PasteHandler = (html: string, plain: string) => void

/** Reads text/html + text/plain from the async clipboard API (asks for permission the first time). */
export async function readClipboard(): Promise<{ html: string; plain: string } | "denied"> {
  try {
    if (navigator.clipboard?.read) {
      const items = await navigator.clipboard.read()
      let html = ""
      let plain = ""
      for (const item of items) {
        if (item.types.includes("text/html")) html = await (await item.getType("text/html")).text()
        if (item.types.includes("text/plain")) plain = await (await item.getType("text/plain")).text()
      }
      return { html, plain }
    }
    return { html: "", plain: await navigator.clipboard.readText() }
  } catch {
    return "denied"
  }
}

/**
 * The place to paste: one calm line. Click it and press ⌘V, or use the button.
 * It grabs focus when you come back to this tab, so ⌘V works straight away.
 * Underneath, the "Grab JD" button is always there to drag again, in case it was removed from the bookmarks bar.
 */
export function PasteZone({ onPaste, onDenied, onInstalled, showButton = true }: { onPaste: PasteHandler; onDenied: () => void; onInstalled: (el: HTMLElement) => void; showButton?: boolean }) {
  const { t } = useI18n()
  const ref = React.useRef<HTMLInputElement>(null)
  React.useEffect(() => {
    const focus = () => {
      if (!document.querySelector("[role=dialog]")) ref.current?.focus({ preventScroll: true })
    }
    window.addEventListener("focus", focus)
    return () => window.removeEventListener("focus", focus)
  }, [])
  return (
    <section className="flex flex-col gap-2" aria-label={t("pasteTitle")}>
      <InputGroup className="bg-background has-[[data-slot=input-group-control]:focus-visible]:border-primary/60 h-12 border-dashed">
        <InputGroupAddon>
          <ClipboardPaste className="text-primary" />
        </InputGroupAddon>
        <InputGroupInput
          ref={ref}
          aria-label={t("pasteTitle")}
          value=""
          onChange={() => {}}
          placeholder={typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches ? t("pastePlaceholderTouch") : t("pastePlaceholder")}
          className="cursor-text text-sm"
          onPaste={(e) => {
            e.preventDefault()
            e.stopPropagation()
            onPaste(e.clipboardData.getData("text/html"), e.clipboardData.getData("text/plain"))
          }}
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="sm"
            variant="secondary"
            onClick={async () => {
              const r = await readClipboard()
              if (r === "denied") onDenied()
              else onPaste(r.html, r.plain)
            }}
          >
            {t("pasteButton")}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      {showButton && (
      <p className="text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 px-1 text-xs">
        {t("pasteLost")}
        <BookmarkletLink size="xs" onDroppedOutside={onInstalled} />
      </p>
      )}
    </section>
  )
}
