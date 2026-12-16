"use client"

import { useEffect } from "react"
import { hasLocale } from "next-intl"
import { LOCALE_STORAGE_KEY } from "./LanguageSwitcher"
import { defaultLocale, routing } from "@/i18n/routing"

export default function RootLocaleRedirect() {
    useEffect(() => {
        let targetLocale = defaultLocale

        try {
            const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY)
            if (stored && hasLocale(routing.locales, stored)) {
                targetLocale = stored
            }
        } catch {
            void 0
        }

        window.location.replace(`/${targetLocale}/`)
    }, [])

    return null
}
