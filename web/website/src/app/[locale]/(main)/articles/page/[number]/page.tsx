import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getTranslations } from "next-intl/server"
import ArticlesPage from "@/features/articles/ArticlesPage"
import { articleDefinitions, getLocalizedArticlesData, pageSize } from "@/features/articles/articles"
import { buildLocaleAlternates, resolveStaticLocale } from "@/i18n/static"

export const dynamicParams = false

type ArticlesPageRouteProps = {
    params: Promise<{ locale: string, number: string }>,
}

export function generateStaticParams() {
    return Array.from({ length: Math.ceil(articleDefinitions.length / pageSize) - 1 }, (_, index) => ({
        number: String(index + 2),
    }))
}

export async function generateMetadata({ params }: ArticlesPageRouteProps): Promise<Metadata> {
    const { locale: rawLocale, number } = await params
    const locale = resolveStaticLocale(rawLocale)
    const t = await getTranslations({ locale, namespace: "articles.meta" })

    return {
        title: t("pageTitle", { number }),
        description: t("pageDescription"),
        alternates: buildLocaleAlternates(`/articles/page/${number}/`),
    }
}

export default async function Page({ params }: ArticlesPageRouteProps) {
    const { locale, number } = await params
    resolveStaticLocale(locale)

    const page = Number(number)
    if (!Number.isInteger(page) || page < 2 || page > Math.ceil(articleDefinitions.length / pageSize)) {
        notFound()
    }

    const { articles, topics } = await getLocalizedArticlesData()

    return <ArticlesPage articles={articles} topics={topics} page={page} />
}
