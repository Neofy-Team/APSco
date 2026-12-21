"use client"

import { useState } from "react"
import { Check, MapPin, MapPinPlus, Pencil, Plus, Trash2 } from "lucide-react"
import { useTranslations } from "next-intl"
import BaseButton from "@/components/Ui/BaseButton"
import DetailsForm from "./components/DetailsForm"
import PanelDialog from "./components/PanelDialog"
import { removeAddress, saveAddress, type Address } from "./model"
import { updatePanel, usePanel } from "./store"
import { panelClass, primaryButton, secondaryButton } from "./styles"

export default function AddressesPage() {
    const t = useTranslations("account")
    const { addresses, profile } = usePanel()
    const [editing, setEditing] = useState<Address | null>(null)
    const [deleting, setDeleting] = useState<Address | null>(null)

    function add() {
        setEditing({
            id: "",
            recipientName: profile.name,
            phone: profile.phone,
            city: "",
            countryCode: "",
            postalCode: "",
            line1: "",
        })
    }

    return (
        <section aria-label={t("nav.addresses")} className={`${panelClass} p-4 md:p-6`}>
            <div className={addresses.length ? "mb-5 flex justify-end" : "flex flex-col items-center gap-5 py-16 text-center"}>
                {!addresses.length && (
                    <>
                        <span className="grid size-18 place-items-center rounded-full border border-accent/25 bg-accent/10 text-accent">
                            <MapPinPlus aria-hidden="true" className="size-9" />
                        </span>
                        <h2 className="text-xl font-bold">{t("noAddresses")}</h2>
                    </>
                )}
                <BaseButton
                    title={t("addAddress")}
                    icon={<Plus aria-hidden="true" className="size-5" />}
                    className={primaryButton}
                    onClick={add}
                />
            </div>
            <ul className="grid gap-4 xl:grid-cols-2">
                {addresses.map((address, index) => (
                    <li key={address.id}
                        className="flex min-w-0 flex-col gap-3 rounded-sm border border-primary/15 bg-primary-10/40
                                   p-4 [overflow-wrap:anywhere] md:p-5"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h2 className="flex min-w-0 items-center gap-1.5 text-m font-bold">
                                <MapPin aria-hidden="true" className="size-5 shrink-0 text-accent" />
                                {address.city} · {address.countryCode}
                            </h2>
                            {index === 0 && (
                                <span className="flex items-center gap-1 text-xs font-bold text-accent">
                                    <Check aria-hidden="true" className="size-4" />
                                    {t("defaultAddress")}
                                </span>
                            )}
                        </div>
                        <p className="flex-1 text-s leading-relaxed text-primary-90">
                            {address.line1} {address.postalCode && <bdi>({address.postalCode})</bdi>}
                        </p>
                        <p className="text-s">{address.recipientName} · <bdi dir="ltr">{address.phone}</bdi></p>
                        <div className="flex flex-wrap items-center gap-2 border-t border-primary/10 pt-3">
                            <BaseButton
                                title={t("edit")}
                                icon={<Pencil aria-hidden="true" className="size-4" />}
                                className={secondaryButton}
                                onClick={() => setEditing(address)}
                            />
                            <BaseButton
                                ariaLabel={t("remove")}
                                icon={<Trash2 aria-hidden="true" className="size-4.5" />}
                                className="grid size-11 place-items-center text-danger hover:bg-danger/10"
                                onClick={() => setDeleting(address)}
                            />
                            {index > 0 && (
                                <BaseButton
                                    title={t("makeDefault")}
                                    className="ms-auto min-h-11 text-s font-bold text-accent hover:text-primary"
                                    onClick={() => updatePanel(panel => ({
                                        ...panel,
                                        addresses: [address, ...panel.addresses.filter(item => item.id !== address.id)],
                                    }))}
                                />
                            )}
                        </div>
                    </li>
                ))}
            </ul>
            {editing && (
                <PanelDialog title={editing.id ? t("editAddress") : t("addAddress")} onClose={() => setEditing(null)}>
                    <DetailsForm
                        kind="address"
                        initial={editing}
                        onCancel={() => setEditing(null)}
                        onSave={address => {
                            updatePanel(panel => saveAddress(panel, address))
                            setEditing(null)
                        }}
                    />
                </PanelDialog>
            )}
            {deleting && (
                <PanelDialog title={t("deleteAddress")} onClose={() => setDeleting(null)}>
                    <p className="mb-5 [overflow-wrap:anywhere]">{deleting.city} · {deleting.line1}</p>
                    <div className="flex gap-3">
                        <BaseButton title={t("cancel")} className={secondaryButton} onClick={() => setDeleting(null)} />
                        <BaseButton
                            title={t("remove")}
                            className="min-h-11 bg-danger px-5 text-s font-bold text-primary-10 hover:bg-danger/90"
                            onClick={() => {
                                updatePanel(panel => removeAddress(panel, deleting.id))
                                setDeleting(null)
                            }}
                        />
                    </div>
                </PanelDialog>
            )}
        </section>
    )
}
