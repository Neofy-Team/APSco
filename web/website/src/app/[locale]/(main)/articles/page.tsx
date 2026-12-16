import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import ArticlesPage from "@/features/articles/ArticlesPage"
import { getLocalizedArticlesData } from "@/features/articles/articles"
import { buildLocaleAlternates, resolveStaticLocale } from "@/i18n/static"

type ArticlesRouteProps = {
    params: Promise<{ locale: string }>,
}

export async function generateMetadata({ params }: ArticlesRouteProps): Promise<Metadata> {
    const locale = resolveStaticLocale((await params).locale)
    const t = await getTranslations({ locale, namespace: "articles.meta" })

    return {
        title: t("title"),
        description: t("description"),
        alternates: buildLocaleAlternates("/articles/"),
    }
}

export default async function Articles({ params }: ArticlesRouteProps) {
    resolveStaticLocale((await params).locale)
    const { articles, topics } = await getLocalizedArticlesData()

    return <ArticlesPage articles={articles} topics={topics} />
}
