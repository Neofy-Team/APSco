import type { Metadata } from "next"
import RootLocaleRedirect from "@/components/Shared/General/RootLocaleRedirect"
import { defaultLocale } from "@/i18n/routing"
import { buildLocaleAlternates } from "@/i18n/static"
import enCommon from "@/messages/en/common.json"

export const metadata: Metadata = {
    title: enCommon.defaultTitle,
    description: enCommon.defaultDescription,
    alternates: buildLocaleAlternates("/"),
}

export default function RootRedirectPage() {
    return (
        <html lang={defaultLocale} dir="ltr">
            <head>
                <noscript>
                    <meta httpEquiv="refresh" content={`0; url=/${defaultLocale}/`} />
                </noscript>
            </head>
            <body className="min-h-dvh">
                <RootLocaleRedirect />
            </body>
        </html>
    )
}
