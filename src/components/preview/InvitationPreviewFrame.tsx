"use client"

import { useEffect, useRef } from "react"
import { useTranslations } from "next-intl"
import {
  DEFAULT_DESKTOP_BACKGROUND,
  DESKTOP_BACKGROUND_FIELD_KEY,
  DESKTOP_CARD_WIDTH,
  type PreviewSnapshot,
} from "@/lib/invitation-preview"

type Props = {
  snapshot: PreviewSnapshot
  children?: React.ReactNode
}

/**
 * Layar penuh pratinjau undangan: wallpaper desktop di belakang + kartu undangan (iframe)
 * selebar HP. Dipakai oleh /preview (snapshot dari sessionStorage, mis. dari editor) dan
 * /preview/[templateId] (demo katalog), supaya keduanya merender persis sama.
 * `children` dirender di atas iframe (mis. tombol kembali).
 */
export function InvitationPreviewFrame({ snapshot, children }: Props) {
  const t = useTranslations("preview")
  const iframeRef = useRef<HTMLIFrameElement>(null)

  useEffect(() => {
    const iframe = iframeRef.current
    if (!iframe) return

    // Mirror the inline editor preview exactly: load the base HTML into the iframe, then push
    // userData/theme via postMessage so images get set with `el.src = url` (a clean JS property
    // assignment) instead of being re-parsed from the srcDoc HTML — the latter can mangle the URL.
    const onLoad = () => {
      iframe.contentWindow?.postMessage(
        { type: "memoriaUpdate", userData: snapshot.userData, theme: snapshot.theme },
        "*"
      )
      iframe.contentWindow?.postMessage({ type: "memoriaGoTo", pageId: snapshot.activePage }, "*")
    }
    iframe.addEventListener("load", onLoad, { once: true })
    iframe.setAttribute("srcdoc", snapshot.html)
    return () => iframe.removeEventListener("load", onLoad)
  }, [snapshot])

  // The wallpaper lives out here rather than inside the iframe, since the iframe is only as
  // wide as the phone column and can't fill the screen behind it.
  const background = snapshot.userData?.[DESKTOP_BACKGROUND_FIELD_KEY] || DEFAULT_DESKTOP_BACKGROUND

  return (
    <div
      className="h-screen w-screen overflow-hidden bg-zinc-900"
      style={{
        backgroundImage: `url('${background}')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <iframe
        ref={iframeRef}
        sandbox="allow-scripts allow-same-origin"
        title={t("frameTitle")}
        className="h-full border-0 shadow-2xl"
        style={{ width: `min(${DESKTOP_CARD_WIDTH}px, 100vw)` }}
      />
      {children}
    </div>
  )
}
