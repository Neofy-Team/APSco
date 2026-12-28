import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import RulesPage from "@/features/rules/RulesPage"
import { buildLocaleAlternates, resolveStaticLocale } from "@/i18n/static"

type RulesRouteProps = {
    params: Promise<{ locale: string }>,
}

export async function generateMetadata({ params }: RulesRouteProps): Promise<Metadata> {
    const locale = resolveStaticLocale((await params).locale)
    const t = await getTranslations({ locale, namespace: "rules.meta" })

    return {
        title: t("title"),
        description: t("description"),
        alternates: buildLocaleAlternates("/rules/"),
    }
}

export default async function Page({ params }: RulesRouteProps) {
    resolveStaticLocale((await params).locale)

    return <RulesPage />
}
