import type { Metadata } from "next"
import { notFound } from "next/navigation"
import ArticleDetailPage from "@/features/articles/ArticleDetailPage"
import { articleDefinitions, getLocalizedArticlesData, pageSize } from "@/features/articles/articles"
import { buildLocaleAlternates, resolveStaticLocale } from "@/i18n/static"

export const dynamicParams = false

type ArticleRouteProps = {
    params: Promise<{ locale: string, slug: string }>,
}

export function generateStaticParams() {
    return articleDefinitions.map(({ slug }) => ({ slug }))
}

async function resolveArticle(slug: string) {
    const { articles } = await getLocalizedArticlesData()
    const index = articles.findIndex(article => article.slug === slug)
    if (index < 0) notFound()

    const article = articles[index]
    const related = articles
        .filter(item => item.topicId === article.topicId && item.slug !== article.slug)
        .slice(0, 3)

    return {
        article,
        related,
        page: Math.floor(index / pageSize) + 1,
    }
}

export async function generateMetadata({ params }: ArticleRouteProps): Promise<Metadata> {
    const { locale, slug } = await params
    resolveStaticLocale(locale)
    const { article } = await resolveArticle(slug)

    return {
        title: article.title,
        description: article.summary,
        alternates: buildLocaleAlternates(`/articles/${slug}/`),
    }
}

export default async function Article({ params }: ArticleRouteProps) {
    const { locale, slug } = await params
    resolveStaticLocale(locale)
    const { article, related, page } = await resolveArticle(slug)

    return <ArticleDetailPage article={article} related={related} page={page} />
}
