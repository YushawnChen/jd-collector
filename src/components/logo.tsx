// The JD Collector mark: two stacked cards, a little pile of jobs. Filled shapes only, so it stays clear when small.
import { cn } from "@/lib/utils"

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={cn("size-4", className)}>
      <rect x="8" y="3" width="13" height="13" rx="3.5" opacity="0.5" />
      <rect x="3" y="8" width="13" height="13" rx="3.5" />
    </svg>
  )
}
