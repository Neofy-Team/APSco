"use client"

import { useState } from "react"
import type { ChangeEvent, FormEvent } from "react"
import { ArrowRight, Phone } from "lucide-react"
import { useTranslations } from "next-intl"
import BaseButton from "@/components/Ui/BaseButton"
import BaseInput from "@/components/Ui/BaseInput"
import { useRouter } from "@/i18n/navigation"

function normalizePhoneDigits(value: string) {
    return value
        .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 1776))
        .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 1632))
}

function isValidPhone(value: string) {
    const cleaned = value.trim().replace(/[\s()-]/g, "")
    return /^\+?\d{7,15}$/.test(cleaned)
}

function GoogleIcon() {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-4.5 shrink-0"
        >
            <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3.01h3.88c2.27-2.09 3.54-5.17 3.54-8.88Z"
            />
            <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.01c-1.07.72-2.44 1.15-4.05 1.15-3.12 0-5.76-2.11-6.71-4.95H1.29v3.11A12 12 0 0 0 12 24Z"
            />
            <path
                fill="#FBBC05"
                d="M5.29 14.28a7.21 7.21 0 0 1 0-4.56V6.61H1.29a12 12 0 0 0 0 10.78l4-3.11Z"
            />
            <path
                fill="#EA4335"
                d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.61l4 3.11c.95-2.84 3.59-4.95 6.71-4.95Z"
            />
        </svg>
    )
}

export default function LoginPage() {
    const t = useTranslations("auth.login")
    const router = useRouter()
    const [phone, setPhone] = useState("")
    const [errorKey, setErrorKey] = useState<"errorEmpty" | "errorInvalid" | null>(null)

    const handlePhoneChange = (event: ChangeEvent<HTMLInputElement>) => {
        const normalized = normalizePhoneDigits(event.target.value)
        setPhone(normalized)
        if (errorKey) setErrorKey(null)
    }

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        const trimmed = phone.trim()
        if (!trimmed) {
            setErrorKey("errorEmpty")
            return
        }

        if (!isValidPhone(trimmed)) {
            setErrorKey("errorInvalid")
            return
        }

        router.push({ pathname: "/verify-otp", query: { phone: trimmed } })
    }

    return (
        <section aria-labelledby="login-heading" className="w-full">
            <div className="mb-4 inline-flex items-center gap-x-2 rounded-sm border
                            border-accent/25 bg-accent/10 px-2.5 py-1 text-xs
                            font-semibold text-accent"
            >
                <span className="size-1.5 rounded-full bg-accent" />
                {t("badge")}
            </div>

            <h1 id="login-heading"
                className="text-2xl leading-tight font-extrabold tracking-tight text-primary"
            >
                {t("title")}
            </h1>

            <p className="mt-2 text-s leading-relaxed text-primary-80">
                {t("description")}
            </p>

            <form onSubmit={handleSubmit}
                  noValidate
                  className="mt-7 flex flex-col gap-y-4"
            >
                <BaseInput
                    id="auth-phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    dir="ltr"
                    label={t("phoneLabel")}
                    placeholder={t("phonePlaceholder")}
                    value={phone}
                    onChange={handlePhoneChange}
                    error={errorKey ? t(errorKey) : undefined}
                    icon={<Phone aria-hidden="true" className="size-4.5" />}
                />

                <BaseButton
                    type="submit"
                    title={t("submit")}
                    icon={
                        <ArrowRight
                            aria-hidden="true"
                            className="size-4 transition-transform duration-200
                                       group-hover/submit:translate-x-0.5 rtl:rotate-180
                                       rtl:group-hover/submit:-translate-x-0.5 sm:size-4.5"
                        />
                    }
                    className="group/submit flex h-11 w-full items-center justify-center
                               gap-x-2 bg-accent px-5 text-s font-bold text-b
                               shadow-[0_12px_28px_-10px_color-mix(in_srgb,var(--accent)_65%,transparent)]
                               transition-all duration-200 hover:bg-accent-tints-40
                               active:scale-[0.99] sm:h-12"
                />
            </form>

            <div className="my-6 flex items-center gap-x-3">
                <span aria-hidden="true" className="h-px flex-1 bg-primary/25" />
                <span className="text-xs font-medium tracking-wider text-primary-80 uppercase">
                    {t("or")}
                </span>
                <span aria-hidden="true" className="h-px flex-1 bg-primary/25" />
            </div>

            <BaseButton
                type="button"
                title={t("continueWithGoogle")}
                iconPosition="start"
                icon={<GoogleIcon />}
                className="flex h-11 w-full items-center justify-center gap-x-2.5 border
                           border-primary/25 bg-primary-30/50 px-5 text-s font-semibold
                           text-primary transition-all duration-200
                           hover:border-accent hover:bg-primary-30/70
                           active:scale-[0.99] sm:h-12 sm:gap-x-3"
            />

            <p className="mt-6 text-center text-xs leading-relaxed text-primary-70 lg:text-start">
                {t("autoAccountNote")}
            </p>
        </section>
    )
}
