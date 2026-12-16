import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import FaqPage from "@/features/faq/FaqPage"
import { getLocalizedFaqData } from "@/features/faq/questions"
import { buildLocaleAlternates, resolveStaticLocale } from "@/i18n/static"

type FaqRouteProps = {
    params: Promise<{ locale: string }>,
}

export async function generateMetadata({ params }: FaqRouteProps): Promise<Metadata> {
    const locale = resolveStaticLocale((await params).locale)
    const t = await getTranslations({ locale, namespace: "faq.meta" })

    return {
        title: t("title"),
        description: t("description"),
        alternates: buildLocaleAlternates("/faq/"),
    }
}

export default async function Page({ params }: FaqRouteProps) {
    resolveStaticLocale((await params).locale)
    const { topics, questions } = await getLocalizedFaqData()

    return <FaqPage topics={topics} questions={questions} />
}
