"use client"

import { ArrowLeft } from "lucide-react"
import { useTranslations } from "next-intl"
import { useRouter } from "@/i18n/navigation"

/**
 * Tombol kembali melayang untuk pratinjau layar penuh. Di HP layar pratinjau tidak punya
 * chrome sama sekali, jadi tanpa ini orang harus menebak gesture/tombol back browser.
 * Kalau halaman dibuka langsung lewat link (tidak ada riwayat), kembali ke katalog.
 */
export function PreviewBackButton() {
  const t = useTranslations("preview")
  const router = useRouter()

  const goBack = () => {
    if (window.history.length > 1) router.back()
    else router.push("/dashboard")
  }

  return (
    <button
      type="button"
      onClick={goBack}
      aria-label={t("back")}
      className="fixed left-3 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/90 text-primary shadow-lg backdrop-blur-sm transition-colors hover:bg-white"
      style={{ top: "max(12px, env(safe-area-inset-top))" }}
    >
      <ArrowLeft className="h-5 w-5" />
    </button>
  )
}
