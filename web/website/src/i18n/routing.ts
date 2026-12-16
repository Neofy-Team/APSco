import { defineRouting } from "next-intl/routing"

export const locales = ["en", "fa", "de", "ar"] as const

export type AppLocale = (typeof locales)[number]

export const defaultLocale: AppLocale = "en"

export type LocaleDirection = "ltr" | "rtl"

export type LocaleInfo = {
    code: AppLocale,
    shortLabel: string,
    nativeName: string,
    dir: LocaleDirection,
    ogLocale: string,
}

export const localeConfig: Record<AppLocale, LocaleInfo> = {
    en: {
        code: "en",
        shortLabel: "EN",
        nativeName: "English",
        dir: "ltr",
        ogLocale: "en_US",
    },
    fa: {
        code: "fa",
        shortLabel: "FA",
        nativeName: "فارسی",
        dir: "rtl",
        ogLocale: "fa_IR",
    },
    de: {
        code: "de",
        shortLabel: "DE",
        nativeName: "Deutsch",
        dir: "ltr",
        ogLocale: "de_DE",
    },
    ar: {
        code: "ar",
        shortLabel: "AR",
        nativeName: "العربية",
        dir: "rtl",
        ogLocale: "ar_AE",
    },
}

export const localeList: LocaleInfo[] = locales.map(code => localeConfig[code])

export function getLocaleDirection(locale: string): LocaleDirection {
    if (locale === "fa" || locale === "ar") {
        return "rtl"
    }

    return "ltr"
}

export function isRtlLocale(locale: string): boolean {
    return getLocaleDirection(locale) === "rtl"
}

export const routing = defineRouting({
    locales,
    defaultLocale,
    localePrefix: "always",
})
