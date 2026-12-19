"use client"

import { useSyncExternalStore, type ReactNode } from "react"
import { NextIntlClientProvider } from "next-intl"
import type { AppMessages } from "@/i18n/messages"
import { defaultLocale, getLocaleDirection, locales, type AppLocale } from "@/i18n/routing"
import en from "@/messages/en/common.json"
import fa from "@/messages/fa/common.json"
import de from "@/messages/de/common.json"
import ar from "@/messages/ar/common.json"
import ErrorPage from "./ErrorPage"

const messages = { en, fa, de, ar }

function subscribe(callback: () => void) {
    window.addEventListener("popstate", callback)
    return () => window.removeEventListener("popstate", callback)
}

function pathLocale() {
    return locales.find(locale => locale === window.location.pathname.split("/")[1]) ?? defaultLocale
}

type Props =
    | { kind: "general", retry: () => void }
    | {
        kind: "404",
        navigation: Record<AppLocale, Pick<AppMessages, "layout" | "categories">>,
        children: ReactNode,
    }

export default function RootError(props: Props) {
    const locale = useSyncExternalStore(subscribe, pathLocale, () => defaultLocale)
    const common = messages[locale]
    const navigation = props.kind === "404" ? props.navigation[locale] : undefined

    return (
        <html lang={locale} dir={getLocaleDirection(locale)}>
            <body>
                <title>{props.kind === "404" ? common.notFound.metaTitle : common.errors.general.title}</title>
                <NextIntlClientProvider locale={locale} timeZone="UTC" messages={{ common, ...navigation }}>
                    {props.kind === "404" ? props.children : <ErrorPage kind="general" retry={props.retry} />}
                </NextIntlClientProvider>
            </body>
        </html>
    )
}
