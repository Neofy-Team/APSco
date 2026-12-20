"use client"

import { useState, type FormEvent } from "react"
import { Check, Info } from "lucide-react"
import { useTranslations } from "next-intl"
import BaseButton from "@/components/Ui/BaseButton"
import BaseInput from "@/components/Ui/BaseInput"
import { isValidPhone, normalizePhoneDigits } from "@/lib/phone"
import type { Address, Profile } from "../model"
import { primaryButton, secondaryButton } from "../styles"

type DetailsFormProps = {
    kind: "profile",
    initial: Profile,
    onSave: (value: Profile) => void,
    onCancel?: never,
} | {
    kind: "address",
    initial: Address,
    onSave: (value: Address) => void,
    onCancel: () => void,
}

const fields = {
    name: { autoComplete: "name", maxLength: 120, type: "text" },
    email: { autoComplete: "email", maxLength: 254, type: "email" },
    phone: { autoComplete: "tel", maxLength: 32, type: "tel" },
    recipientName: { autoComplete: "name", maxLength: 120, type: "text" },
    countryCode: { autoComplete: "country", maxLength: 2, type: "text" },
    city: { autoComplete: "address-level2", maxLength: 120, type: "text" },
    line1: { autoComplete: "address-line1", maxLength: 200, type: "text" },
    postalCode: { autoComplete: "postal-code", maxLength: 24, type: "text" },
} as const

type Field = keyof typeof fields
const profileFields: Field[] = ["name", "phone", "email"]
const addressFields: Field[] = ["recipientName", "phone", "countryCode", "city", "line1", "postalCode"]

export default function DetailsForm(props: DetailsFormProps) {
    const t = useTranslations("account")
    const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
    const [values, setValues] = useState<Partial<Record<Field, string>>>(props.initial)
    const keys = props.kind === "profile" ? profileFields : addressFields

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const messages: Partial<Record<Field, string>> = {}
        const get = (field: Field) => values[field]?.trim() ?? ""
        const phone = normalizePhoneDigits(get("phone"))
        const countryCode = get("countryCode").toUpperCase()
        const email = get("email")

        for (const field of keys) {
            if (!get(field) && field !== "postalCode") messages[field] = t("required")
            else if (field === "phone" && !isValidPhone(phone)) messages.phone = t("badPhone")
            else if (field === "countryCode" && !/^[A-Z]{2}$/.test(countryCode)) messages.countryCode = t("badCountry")
            else if (field === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) messages.email = t("badEmail")
        }

        setErrors(messages)
        const invalid = keys.find(key => messages[key])
        if (invalid) {
            event.currentTarget.querySelector<HTMLInputElement>(`[name="${invalid}"]`)?.focus()
            return
        }

        if (props.kind === "profile") {
            props.onSave({ name: get("name"), phone, email })
        } else {
            props.onSave({
                id: props.initial.id || crypto.getRandomValues(new Uint32Array(3)).join("-"),
                recipientName: get("recipientName"),
                phone,
                countryCode,
                city: get("city"),
                line1: get("line1"),
                postalCode: normalizePhoneDigits(get("postalCode")),
            })
        }
    }

    return (
        <form noValidate onSubmit={submit} className="flex flex-col gap-6">
            <p className="flex items-start gap-2 text-s leading-relaxed text-primary-90">
                <Info aria-hidden="true" className="mt-0.5 size-4.5 shrink-0 text-accent" />
                {t("privacy")}
            </p>
            <div className="grid gap-x-4 gap-y-6 md:grid-cols-2">
                {keys.map(key => (
                    <BaseInput
                        key={key}
                        name={key}
                        label={t(`fields.${key}`)}
                        required={key !== "postalCode"}
                        {...fields[key]}
                        dir={["email", "phone", "countryCode"].includes(key) ? "ltr" : undefined}
                        value={values[key] ?? ""}
                        error={errors[key]}
                        containerClassName={["name", "line1", "postalCode"].includes(key) ? "min-w-0 md:col-span-2" : "min-w-0"}
                        onChange={event => {
                            const value = event.target.value
                            setValues(current => ({ ...current, [key]: value }))
                            setErrors(current => ({ ...current, [key]: undefined }))
                        }}
                    />
                ))}
            </div>
            <div className="flex flex-wrap gap-3 border-t border-primary/15 pt-5">
                <BaseButton
                    type="submit"
                    title={props.kind === "address" && !props.initial.id ? t("addAddress") : t("save")}
                    icon={<Check aria-hidden="true" className="size-4" />}
                    className={primaryButton}
                />
                {props.onCancel && <BaseButton title={t("cancel")} onClick={props.onCancel} className={secondaryButton} />}
            </div>
        </form>
    )
}
