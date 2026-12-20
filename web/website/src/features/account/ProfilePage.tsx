"use client"

import { useState } from "react"
import { CircleCheck, UserRound } from "lucide-react"
import { useTranslations } from "next-intl"
import DetailsForm from "./components/DetailsForm"
import { updatePanel, usePanel } from "./store"
import { panelClass } from "./styles"

export default function ProfilePage() {
    const t = useTranslations("account")
    const { profile } = usePanel()
    const [saved, setSaved] = useState(false)

    return (
        <section className={`${panelClass} p-5 md:p-8`} onInput={() => setSaved(false)}>
            <h2 className="mb-3 flex items-center gap-2 text-l font-bold">
                <UserRound aria-hidden="true" className="size-5 text-accent" />
                {t("contact")}
            </h2>
            <DetailsForm
                key={JSON.stringify(profile)}
                kind="profile"
                initial={profile}
                onSave={value => {
                    updatePanel(panel => ({ ...panel, profile: value }))
                    setSaved(true)
                }}
            />
            {saved && (
                <p role="status" className="mt-4 flex items-center gap-2 text-s text-primary">
                    <CircleCheck aria-hidden="true" className="size-5 text-success" />
                    {t("saved")}
                </p>
            )}
        </section>
    )
}
