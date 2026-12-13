import { notFound } from "next/navigation"
import ArticleDetailPage from "@/features/articles/ArticleDetailPage"
import { articles, pageSize } from "@/features/articles/articles"

type ArticleProps = {
    params: Promise<{ slug: string }>,
}

export function generateStaticParams() {
    return articles.map(({ slug }) => ({ slug }))
}

async function getArticle(params: ArticleProps["params"]) {
    const { slug } = await params
    const index = articles.findIndex(article => article.slug === slug)
    if (index < 0) notFound()

    return { article: articles[index], page: Math.floor(index / pageSize) + 1 }
}

export async function generateMetadata({ params }: ArticleProps) {
    const { article } = await getArticle(params)

    return { title: `${article.title} | APSco`, description: article.summary }
}

export default async function Article({ params }: ArticleProps) {
    const { article, page } = await getArticle(params)

    return <ArticleDetailPage article={article} page={page} />
}
