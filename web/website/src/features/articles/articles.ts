import { getMessages } from "next-intl/server"
import type { AppMessages } from "@/i18n/messages"

export type ArticleSlug = keyof AppMessages["articles"]["items"]

export type ArticleTopicId = keyof AppMessages["articles"]["topics"]

export type Article = {
    slug: ArticleSlug,
    topicId: ArticleTopicId,
    topic: string,
    title: string,
    summary: string,
    image: string,
    alt: string,
    body: { heading: string, text: string }[],
}

export type ArticleTopicOption = {
    id: ArticleTopicId,
    title: string,
}

export const pageSize = 15

export function articlesHref(page: number) {
    return page === 1 ? "/articles/" : `/articles/page/${page}/`
}

type ArticleDefinition = {
    slug: ArticleSlug,
    topicId: ArticleTopicId,
    image: string,
}

export const articleDefinitions: ArticleDefinition[] = [
    {
        slug: "espresso-machine-by-touch",
        topicId: "product-design",
        image: "/images/home-espresso-detail.webp",
    },
    {
        slug: "one-set-of-parts",
        topicId: "learning",
        image: "/images/home-category-learning.webp",
    },
    {
        slug: "toy-crane-balance",
        topicId: "engineering",
        image: "/images/home-category-toys.webp",
    },
    {
        slug: "desk-lamp-placement",
        topicId: "workspace",
        image: "/images/home-category-office.webp",
    },
    {
        slug: "from-parts-to-prototype",
        topicId: "engineering",
        image: "/images/home-about-assembly.webp",
    },
    {
        slug: "arranging-everyday-objects",
        topicId: "home",
        image: "/images/home-category-home.webp",
    },
    {
        slug: "paper-bridge",
        topicId: "learning",
        image: "/images/home-category-learning.webp",
    },
    {
        slug: "dial-markings",
        topicId: "product-design",
        image: "/images/home-espresso-detail.webp",
    },
    {
        slug: "desk-layout",
        topicId: "workspace",
        image: "/images/home-category-office.webp",
    },
    {
        slug: "assembly-order",
        topicId: "engineering",
        image: "/images/home-about-assembly.webp",
    },
    {
        slug: "shelf-silhouettes",
        topicId: "home",
        image: "/images/home-category-home.webp",
    },
    {
        slug: "wheel-size",
        topicId: "learning",
        image: "/images/home-category-toys.webp",
    },
    {
        slug: "handle-shapes",
        topicId: "product-design",
        image: "/images/home-category-espresso.webp",
    },
    {
        slug: "gears",
        topicId: "engineering",
        image: "/images/home-category-learning.webp",
    },
    {
        slug: "lighting-materials",
        topicId: "workspace",
        image: "/images/home-category-office.webp",
    },
    {
        slug: "coffee-corner",
        topicId: "home",
        image: "/images/home-category-espresso.webp",
    },
]

const topicIds: ArticleTopicId[] = [
    "product-design",
    "learning",
    "engineering",
    "workspace",
    "home",
]

export async function getLocalizedArticlesData(): Promise<{
    articles: Article[],
    topics: ArticleTopicOption[],
}> {
    const messages = (await getMessages()) as AppMessages
    const articlesMessages = messages.articles

    const articles: Article[] = articleDefinitions.map(definition => {
        const entry = articlesMessages.items[definition.slug]

        return {
            slug: definition.slug,
            topicId: definition.topicId,
            topic: articlesMessages.topics[definition.topicId],
            title: entry.title,
            summary: entry.summary,
            image: definition.image,
            alt: entry.alt,
            body: entry.body,
        }
    })

    const topics: ArticleTopicOption[] = topicIds.map(id => ({
        id,
        title: articlesMessages.topics[id],
    }))

    return { articles, topics }
}
