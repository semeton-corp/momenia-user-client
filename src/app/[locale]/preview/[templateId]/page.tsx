"use client"

import { useMemo } from "react"
import { useParams } from "next/navigation"
import { useLocale, useTranslations } from "next-intl"
import { InvitationPreviewFrame } from "@/components/preview/InvitationPreviewFrame"
import { PreviewBackButton } from "@/components/preview/PreviewBackButton"
import { useInvitationTemplateDetail } from "@/hooks/useInvitationTemplates"
import { buildPreviewSnapshot } from "@/lib/invitation-preview"

// Demo template katalog. Dibuka di TAB YANG SAMA lewat router.push dari tombol "Demo", dan
// template diambil dari ID di URL — jadi Back browser berfungsi (ada entri riwayat), halaman
// bisa di-refresh, dan link-nya bisa dibagikan. Sebelumnya demo dibuka di tab baru ke
// /preview polos (isinya dititipkan di sessionStorage), sehingga di HP tidak ada riwayat
// untuk Back dan tab sebelumnya sulit dicapai.
export default function PreviewByTemplatePage() {
  const t = useTranslations("preview")
  const locale = useLocale()
  const { templateId } = useParams<{ templateId: string }>()
  const { data, isLoading, isError } = useInvitationTemplateDetail(templateId ?? null)

  const template = data?.template
  const snapshot = useMemo(
    // No fieldValues: every slot falls back to its schema placeholder, which is what a demo shows.
    () => (template ? buildPreviewSnapshot({ template }, locale, { activePage: "cover" }) : null),
    [template, locale],
  )

  if (snapshot) {
    return (
      <InvitationPreviewFrame snapshot={snapshot}>
        <PreviewBackButton />
      </InvitationPreviewFrame>
    )
  }

  return (
    <div className="flex h-screen flex-col items-center justify-center gap-4 px-6 text-center text-sm text-zinc-500">
      {isLoading ? (
        <p className="text-zinc-400">{t("loading")}</p>
      ) : (
        <>
          <p>{isError || !template ? t("notFound") : t("loading")}</p>
          <PreviewBackButton />
        </>
      )}
    </div>
  )
}
