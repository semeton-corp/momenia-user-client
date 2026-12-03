"use client"

import { useMemo, useSyncExternalStore } from "react"
import { useTranslations } from "next-intl"
import { InvitationPreviewFrame } from "@/components/preview/InvitationPreviewFrame"
import { PREVIEW_STORAGE_KEY, type PreviewSnapshot } from "@/lib/invitation-preview"

function subscribe() {
  return () => {}
}

function getSnapshot() {
  return sessionStorage.getItem(PREVIEW_STORAGE_KEY)
}

function getServerSnapshot() {
  return null
}

// Pratinjau dari editor / daftar undangan: isinya (termasuk edit yang belum disimpan) dititipkan
// lewat sessionStorage oleh openInvitationPreview(), lalu halaman ini dibuka di tab baru.
// Demo template katalog TIDAK lewat sini — itu di /preview/[templateId].
export default function PreviewPage() {
  const t = useTranslations("preview")
  // sessionStorage is browser-only; useSyncExternalStore reads it without a hydration mismatch
  // (server snapshot is null, client swaps in the real value right after hydration).
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  const state = useMemo<PreviewSnapshot | null>(() => {
    if (!raw) return null
    try {
      return JSON.parse(raw) as PreviewSnapshot
    } catch {
      return null
    }
  }, [raw])

  if (raw === null || !state) {
    return <div className="flex h-screen items-center justify-center text-sm text-zinc-400">{t("loading")}</div>
  }

  return <InvitationPreviewFrame snapshot={state} />
}
