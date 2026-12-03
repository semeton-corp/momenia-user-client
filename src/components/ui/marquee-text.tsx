"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

type MarqueeTextProps = {
  text: string
  className?: string
}

// Kecepatan geser (px per detik) dan batas bawah durasi satu arah.
const SPEED_PX_PER_SEC = 45
const MIN_SECONDS = 2.5

/**
 * Satu baris teks yang dipotong "..." kalau kepanjangan. Ditekan -> teksnya berjalan
 * (marquee) sampai ujung, balik lagi, terus berulang; ditekan lagi -> berhenti. Teks yang
 * muat tidak bisa ditekan dan tampil biasa.
 *
 * Kalau pengguna meminta "reduce motion", tidak ada animasi: teks malah diperlihatkan penuh
 * (membungkus ke baris berikutnya) saat ditekan.
 */
export function MarqueeText({ text, className }: MarqueeTextProps) {
  const containerRef = React.useRef<HTMLSpanElement>(null)
  const [mode, setMode] = React.useState<"idle" | "running" | "expanded">("idle")
  const [distance, setDistance] = React.useState(0)

  // Judul berganti (mis. pindah template) -> kembali ke keadaan awal. Disesuaikan saat
  // render (bukan di effect), supaya tidak ada kedipan frame dengan animasi lama.
  const [lastText, setLastText] = React.useState(text)
  if (text !== lastText) {
    setLastText(text)
    setMode("idle")
  }

  const toggle = () => {
    if (mode !== "idle") {
      setMode("idle")
      return
    }
    const el = containerRef.current
    if (!el) return
    const overflow = el.scrollWidth - el.clientWidth
    if (overflow <= 1) return // muat -> tidak ada yang perlu dijalankan

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setMode("expanded")
      return
    }
    setDistance(overflow)
    setMode("running")
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      toggle()
    }
  }

  const duration = Math.max(MIN_SECONDS, distance / SPEED_PX_PER_SEC)

  return (
    <span
      ref={containerRef}
      role="button"
      tabIndex={0}
      aria-pressed={mode !== "idle"}
      title={text}
      onClick={toggle}
      onKeyDown={onKeyDown}
      className={cn(
        "block min-w-0 cursor-pointer select-none",
        mode === "idle" && "truncate",
        mode === "running" && "overflow-hidden whitespace-nowrap",
        mode === "expanded" && "whitespace-normal break-words",
        className,
      )}
    >
      {mode === "running" ? (
        <span
          className="inline-block will-change-transform"
          style={
            {
              "--marquee-distance": `-${distance}px`,
              animation: `marquee-run ${duration * 2}s ease-in-out infinite alternate`,
            } as React.CSSProperties
          }
        >
          {text}
        </span>
      ) : (
        text
      )}
    </span>
  )
}
