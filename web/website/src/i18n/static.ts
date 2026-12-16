import { notFound } from "next/navigation"
import { hasLocale } from "next-intl"
import { setRequestLocale } from "next-intl/server"
import { locales, routing } from "./routing"
import type { AppLocale } from "./routing"

export function resolveStaticLocale(locale: string): AppLocale {
    if (!hasLocale(routing.locales, locale)) {
        notFound()
    }

    setRequestLocale(locale)
    return locale
}

export function buildLocaleAlternates(pathname = "/") {
    const normalized = pathname.startsWith("/") ? pathname : `/${pathname}`
    const withTrailingSlash = normalized.endsWith("/") ? normalized : `${normalized}/`

    const languages = Object.fromEntries(
        locales.map(locale => [
            locale,
            withTrailingSlash === "/" ? `/${locale}/` : `/${locale}${withTrailingSlash}`,
        ])
    )

    return {
        languages: {
            ...languages,
            "x-default": withTrailingSlash === "/" ? "/en/" : `/en${withTrailingSlash}`,
        },
    }
}
