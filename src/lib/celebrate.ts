import confetti from "canvas-confetti"

const calm = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches

/** A short, quiet two-note chime made on the fly (no sound file needed). */
function chime() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new Ctx()
    ;[659.25, 987.77].forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      const t = ctx.currentTime + i * 0.12
      osc.type = "sine"
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(0.12, t + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45)
      osc.connect(gain).connect(ctx.destination)
      osc.start(t)
      osc.stop(t + 0.5)
    })
    window.setTimeout(() => void ctx.close(), 1000)
  } catch {
    /* no audio */
  }
}

/** Confetti + chime + a little buzz on phones. `from` is the element to burst out of. */
export function celebrate(from?: Element | null, big = false) {
  chime()
  navigator.vibrate?.(big ? [40, 60, 40] : 40)
  if (calm()) return
  const r = from?.getBoundingClientRect()
  const origin = r ? { x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height / 2) / innerHeight } : { x: 0.5, y: 0.4 }
  void confetti({ particleCount: big ? 160 : 90, spread: big ? 100 : 70, startVelocity: 38, origin, zIndex: 100 })
  if (big) {
    window.setTimeout(() => void confetti({ particleCount: 70, angle: 60, spread: 60, origin: { x: 0, y: 0.7 }, zIndex: 100 }), 180)
    window.setTimeout(() => void confetti({ particleCount: 70, angle: 120, spread: 60, origin: { x: 1, y: 0.7 }, zIndex: 100 }), 180)
  }
}
