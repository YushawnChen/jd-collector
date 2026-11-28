import * as React from "react"
import { GripVertical } from "lucide-react"

import grabSource from "@/bookmarklet/grab.min.js?raw"
import { useI18n } from "@/lib/i18n"
import { Button } from "@/components/ui/button"

/** The button's code. It picks its message language from the browser, so it's the same for everyone. */
export const BOOKMARKLET = "javascript:" + encodeURIComponent(`(function(){${grabSource}})()`)

/**
 * The draggable "Grab JD" button. React refuses javascript: URLs in JSX, so the href is set on the DOM node.
 * A page can't see the bookmarks bar, so `onDroppedOutside` fires when the drag ended somewhere outside
 * this page that accepted it — almost always the bookmarks bar.
 */
export function BookmarkletLink({ size = "lg", onDroppedOutside }: { size?: "xs" | "sm" | "default" | "lg"; onDroppedOutside?: (el: HTMLElement) => void }) {
  const { t } = useI18n()
  const ref = React.useRef<HTMLAnchorElement>(null)
  const droppedInside = React.useRef(false)
  React.useEffect(() => {
    ref.current?.setAttribute("href", BOOKMARKLET)
  }, [])
  React.useEffect(() => {
    const mark = () => (droppedInside.current = true)
    document.addEventListener("drop", mark, true)
    return () => document.removeEventListener("drop", mark, true)
  }, [])
  return (
    // Safari will not start dragging a link that has user-select:none (the button style) unless told it is draggable;
    // the press-down nudge is turned off so it never fights the drag.
    <Button asChild size={size} className="cursor-grab select-auto [-webkit-user-drag:element] active:not-aria-[haspopup]:translate-y-0 active:cursor-grabbing">
      <a
        ref={ref}
        onClick={(e) => e.preventDefault()}
        draggable
        title={t("dragHint")}
        onDragStart={() => (droppedInside.current = false)}
        onDragEnd={(e) => {
          if (!droppedInside.current && e.dataTransfer.dropEffect !== "none" && ref.current) onDroppedOutside?.(ref.current)
        }}
      >
        <GripVertical data-icon="inline-start" />
        {t("grab")}
      </a>
    </Button>
  )
}
