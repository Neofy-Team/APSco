import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import AboutUsPage from "@/features/about-us/AboutUsPage"
import { buildLocaleAlternates, resolveStaticLocale } from "@/i18n/static"

type AboutRouteProps = {
    params: Promise<{ locale: string }>,
}

export async function generateMetadata({ params }: AboutRouteProps): Promise<Metadata> {
    const locale = resolveStaticLocale((await params).locale)
    const t = await getTranslations({ locale, namespace: "about.meta" })

    return {
        title: t("title"),
        description: t("description"),
        alternates: buildLocaleAlternates("/about-us/"),
    }
}

export default async function AboutUs({ params }: AboutRouteProps) {
    resolveStaticLocale((await params).locale)

    return <AboutUsPage />
}
