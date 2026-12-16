import { getTranslations } from "next-intl/server"

export type FaqTopicId = "all" | "products" | "process" | "partnerships"

export type FaqItem = {
    id: string,
    topicId: Exclude<FaqTopicId, "all">,
    question: string,
    answer: string,
    link?: {
        title: string,
        href: string,
    },
}

export type FaqTopicOption = {
    id: FaqTopicId,
    title: string,
}

export async function getLocalizedFaqData(): Promise<{
    topics: FaqTopicOption[],
    questions: FaqItem[],
}> {
    const t = await getTranslations("faq")

    const topics: FaqTopicOption[] = [
        { id: "all", title: t("topics.all") },
        { id: "products", title: t("topics.products") },
        { id: "process", title: t("topics.process") },
        { id: "partnerships", title: t("topics.partnerships") },
    ]

    const questions: FaqItem[] = [
        {
            id: "whatApscoMakes",
            topicId: "products",
            question: t("items.whatApscoMakes.question"),
            answer: t("items.whatApscoMakes.answer"),
            link: {
                title: t("items.whatApscoMakes.linkTitle"),
                href: "/#our-products",
            },
        },
        {
            id: "checkSpecifications",
            topicId: "products",
            question: t("items.checkSpecifications.question"),
            answer: t("items.checkSpecifications.answer"),
        },
        {
            id: "buyDirectly",
            topicId: "products",
            question: t("items.buyDirectly.question"),
            answer: t("items.buyDirectly.answer"),
        },
        {
            id: "ideaToProduct",
            topicId: "process",
            question: t("items.ideaToProduct.question"),
            answer: t("items.ideaToProduct.answer"),
            link: {
                title: t("items.ideaToProduct.linkTitle"),
                href: "/#our-process",
            },
        },
        {
            id: "whenProductReview",
            topicId: "process",
            question: t("items.whenProductReview.question"),
            answer: t("items.whenProductReview.answer"),
        },
        {
            id: "partnershipIdea",
            topicId: "partnerships",
            question: t("items.partnershipIdea.question"),
            answer: t("items.partnershipIdea.answer"),
        },
        {
            id: "bulkEnquiry",
            topicId: "partnerships",
            question: t("items.bulkEnquiry.question"),
            answer: t("items.bulkEnquiry.answer"),
        },
    ]

    return { topics, questions }
}
