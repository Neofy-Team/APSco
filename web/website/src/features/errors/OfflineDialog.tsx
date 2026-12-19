"use client"

import { useEffect, useRef, useState } from "react"
import { useTranslations } from "next-intl"
import ErrorPage from "./ErrorPage"

export default function OfflineDialog() {
    const t = useTranslations("common.errors")
    const [offline, setOffline] = useState(false)
    const dialog = useRef<HTMLDialogElement>(null)

    useEffect(() => {
        const element = dialog.current
        function update() {
            setOffline(!navigator.onLine)
            if (navigator.onLine) element?.close()
            else element?.showModal()
        }

        update()
        window.addEventListener("online", update)
        window.addEventListener("offline", update)
        return () => {
            window.removeEventListener("online", update)
            window.removeEventListener("offline", update)
        }
    }, [])

    return (
        <dialog ref={dialog} aria-label={t("offline.title")} className="fixed inset-0 m-0 size-full max-h-none max-w-none bg-bg">
            {offline && <ErrorPage kind="offline" dismiss={() => dialog.current?.close()} />}
        </dialog>
    )
}
