import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import HomePage from "@/features/home/HomePage"
import { buildLocaleAlternates, resolveStaticLocale } from "@/i18n/static"

type HomeRouteProps = {
    params: Promise<{ locale: string }>,
}

export async function generateMetadata({ params }: HomeRouteProps): Promise<Metadata> {
    const locale = resolveStaticLocale((await params).locale)
    const t = await getTranslations({ locale, namespace: "home.meta" })

    return {
        title: {
            absolute: t("title"),
        },
        description: t("description"),
        alternates: buildLocaleAlternates("/"),
    }
}

export default async function Home({ params }: HomeRouteProps) {
    resolveStaticLocale((await params).locale)

    return <HomePage />
}
