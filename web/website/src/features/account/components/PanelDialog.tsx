"use client"

import { useEffect, useRef, type ReactNode } from "react"
import { X } from "lucide-react"
import { useTranslations } from "next-intl"
import { useLenis } from "lenis/react"
import BaseButton from "@/components/Ui/BaseButton"

type PanelDialogProps = {
    title: string,
    onClose: () => void,
    children: ReactNode,
}

export default function PanelDialog({ title, onClose, children }: PanelDialogProps) {
    const ref = useRef<HTMLDialogElement>(null)
    const lenis = useLenis()
    const t = useTranslations("account")

    useEffect(() => {
        const dialog = ref.current
        dialog?.showModal()
        lenis?.stop()
        return () => {
            dialog?.close()
            lenis?.start()
        }
    }, [lenis])

    return (
        <dialog ref={ref}
                aria-labelledby="account-dialog-title"
                data-lenis-prevent
                onCancel={onClose}
                onClick={event => {
                    if (event.target === event.currentTarget) onClose()
                }}
                className="m-auto max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-xl overflow-y-auto overscroll-contain
                           rounded-sm border border-primary/20 bg-primary-20 text-primary shadow-xl
                           backdrop:bg-primary-10/80 backdrop:backdrop-blur-sm"
        >
            <div className="p-4 md:p-6">
                <div className="mb-6 flex items-center justify-between gap-3 border-b border-primary/15 pb-3">
                    <h2 id="account-dialog-title" className="text-l font-bold">{title}</h2>
                    <BaseButton
                        ariaLabel={t("close")}
                        icon={<X aria-hidden="true" className="size-5" />}
                        onClick={onClose}
                        className="grid size-11 shrink-0 place-items-center text-primary-90 hover:bg-primary/10"
                    />
                </div>
                {children}
            </div>
        </dialog>
    )
}
