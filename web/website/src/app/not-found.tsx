import type { Metadata } from "next"
import NextLink from "next/link"
import { ArrowRight } from "lucide-react"
import { defaultLocale } from "@/i18n/routing"
import enCommon from "@/messages/en/common.json"

export const metadata: Metadata = {
    title: `${enCommon.notFound.metaTitle} | ${enCommon.siteName}`,
    description: enCommon.notFound.metaDescription,
}

export default function RootNotFound() {
    return (
        <html lang={defaultLocale} dir="ltr">
            <body className="flex min-h-dvh items-center justify-center p-5">
                <main className="glass max-w-md bg-primary-10/70 p-8 text-center text-primary">
                    <p className="inline-block rounded-sm border border-accent/25 bg-accent/10
                                  px-3 py-1 text-xs font-bold text-accent"
                    >
                        {enCommon.notFound.badge}
                    </p>
                    <h1 className="mt-4 text-2xl leading-tight font-extrabold tracking-tight">
                        {enCommon.notFound.title}
                    </h1>
                    <p className="mt-3 text-s leading-relaxed text-primary-80">
                        {enCommon.notFound.description}
                    </p>
                    <NextLink
                        href={`/${defaultLocale}/`}
                        className="mt-6 inline-flex items-center gap-x-2 rounded-[.2rem]
                                   bg-accent px-5 py-2.5 text-s font-extrabold text-b
                                   transition-colors duration-200 hover:bg-accent-tints-40"
                    >
                        {enCommon.notFound.backHome}
                        <ArrowRight aria-hidden="true" className="size-4" />
                    </NextLink>
                </main>
            </body>
        </html>
    )
}
