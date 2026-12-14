import { notFound } from "next/navigation"
import ArticlesPage from "@/features/articles/ArticlesPage"
import { articles, pageSize } from "@/features/articles/articles"

type PageProps = {
    params: Promise<{ number: string }>,
}

export function generateStaticParams() {
    return Array.from({ length: Math.ceil(articles.length / pageSize) - 1 }, (_, index) => ({
        number: String(index + 2),
    }))
}

export async function generateMetadata({ params }: PageProps) {
    const { number } = await params

    return { title: `Articles – Page ${number} | APSco`, description: "More articles from APSco." }
}

export default async function Page({ params }: PageProps) {
    const page = Number((await params).number)
    if (!Number.isInteger(page) || page < 2 || page > Math.ceil(articles.length / pageSize)) notFound()

    return <ArticlesPage page={page} />
}
