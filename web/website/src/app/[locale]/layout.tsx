import type { Metadata } from "next"
import type { ReactNode } from "react"
import { NextIntlClientProvider } from "next-intl"
import { getTranslations } from "next-intl/server"
import OfflineDialog from "@/features/errors/OfflineDialog"
import { getMessagesForLocale } from "@/i18n/messages"
import { getLocaleDirection, localeConfig, locales } from "@/i18n/routing"
import { resolveStaticLocale } from "@/i18n/static"

export const dynamicParams = false

export function generateStaticParams() {
    return locales.map(locale => ({ locale }))
}

type LocaleLayoutProps = {
    children: ReactNode,
    params: Promise<{ locale: string }>,
}

export async function generateMetadata({ params }: Omit<LocaleLayoutProps, "children">): Promise<Metadata> {
    const locale = resolveStaticLocale((await params).locale)
    const t = await getTranslations({ locale, namespace: "common" })

    return {
        title: {
            default: t("defaultTitle"),
            template: `%s | ${t("siteName")}`,
        },
        description: t("defaultDescription"),
        openGraph: {
            siteName: t("siteName"),
            locale: localeConfig[locale].ogLocale,
        },
    }
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
    const locale = resolveStaticLocale((await params).locale)
    const dir = getLocaleDirection(locale)
    const messages = await getMessagesForLocale(locale)

    return (
        <html lang={locale} dir={dir}>
            <body className="min-h-dvh">
                <NextIntlClientProvider locale={locale} messages={messages}>
                    {children}
                    <OfflineDialog />
                </NextIntlClientProvider>
            </body>
        </html>
    )
}
