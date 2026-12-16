"use client"

import { useState } from "react"
import { ChevronDown, Search } from "lucide-react"
import { useTranslations } from "next-intl"
import BaseButton from "@/components/Ui/BaseButton"
import BaseInput from "@/components/Ui/BaseInput"
import { Link } from "@/i18n/navigation"
import ArticleRow from "./components/ArticleRow"
import { articlesHref, pageSize } from "./articles"
import type { Article, ArticleTopicId, ArticleTopicOption } from "./articles"

type ArticlesPageProps = {
    articles: Article[],
    topics: ArticleTopicOption[],
    page?: number,
}

const heading = "border-s-3 border-accent ps-3 text-xl leading-tight font-bold"

export default function ArticlesPage({ articles, topics, page = 1 }: ArticlesPageProps) {
    const t = useTranslations("articles.ui")
    const [expanded, setExpanded] = useState(false)
    const [query, setQuery] = useState("")
    const [topicId, setTopicId] = useState<ArticleTopicId | "">("")
    const [resultPage, setResultPage] = useState(1)

    const search = query.trim().toLowerCase()
    const filtering = Boolean(search || topicId)
    const matches = articles.filter(article =>
        (!topicId || topicId === article.topicId) &&
        [article.title, article.summary, article.topic].some(value => value.toLowerCase().includes(search))
    )
    const total = Math.ceil(matches.length / pageSize)
    const current = filtering ? resultPage : page
    const featured = !filtering && page === 1 ? articles[0] : undefined
    const rows = matches.slice(featured ? 1 : (current - 1) * pageSize, current * pageSize)
    const activeTopicLabel = topicId ? topics.find(item => item.id === topicId)?.title : undefined

    const filterOptions: { id: ArticleTopicId | "", title: string, count: number }[] = [
        { id: "", title: t("allCategories"), count: articles.length },
        ...topics.map(item => ({
            id: item.id,
            title: item.title,
            count: articles.filter(article => article.topicId === item.id).length,
        })),
    ]

    return (
        <main className="glass overflow-clip! bg-primary-10/70 text-primary">
            <header className="bg-radial-[ellipse_at_top] from-accent-shades-30 to-transparent px-5 py-10 md:py-14">
                <h1 className="text-center text-3xl font-extrabold tracking-tight">
                    {t("heading")}
                </h1>
                <BaseInput
                    type="search"
                    aria-label={t("searchAriaLabel")}
                    placeholder={t("searchPlaceholder")}
                    value={query}
                    onChange={event => {
                        setQuery(event.target.value)
                        setResultPage(1)
                    }}
                    icon={<Search className="size-5" />}
                    containerClassName="mx-auto mt-6 max-w-xl"
                    inputClassName="rounded-full! bg-primary-10/60! placeholder:text-primary-80!"
                />
            </header>
            <div className="mx-auto max-w-7xl px-5 pb-10 md:px-12">
                {featured && (
                    <section className="mb-12">
                        <h2 className={heading}>{t("latestArticle")}</h2>
                        <div className="mt-6">
                            <ArticleRow article={featured} featured />
                        </div>
                    </section>
                )}
                <div className="grid min-w-0 grid-cols-1 gap-8 lg:grid-cols-[1fr_25%] lg:gap-14">
                    <aside className="sticky top-14 z-10 self-start rounded-lg bg-primary-10/95
                                      lg:top-32 lg:col-start-2 lg:row-start-1 lg:bg-transparent"
                    >
                        <h2 className={`hidden lg:block ${heading}`}>{t("categories")}</h2>
                        <h2 className="lg:hidden">
                            <button type="button"
                                    aria-expanded={expanded}
                                    aria-controls="article-categories"
                                    onClick={() => setExpanded(open => !open)}
                                    className="flex min-h-14 w-full items-center justify-between gap-3 rounded-lg
                                               px-4 py-3 text-start text-l font-bold focus-visible:outline-accent"
                            >
                                <span className="flex flex-wrap items-baseline gap-x-3">
                                    {t("categories")}
                                    {activeTopicLabel && (
                                        <span className="text-s font-medium text-accent">{activeTopicLabel}</span>
                                    )}
                                </span>
                                <ChevronDown
                                    aria-hidden="true"
                                    className={`size-5 shrink-0 text-accent duration-300 ease-in-out motion-safe:transition-transform
                                                ${expanded ? "rotate-180" : ""}`}
                                />
                            </button>
                        </h2>
                        <div id="article-categories"
                             className={`grid transition-[grid-template-rows,opacity,visibility] duration-300 ease-in-out
                                         motion-reduce:transition-none lg:visible lg:grid-rows-[1fr] lg:opacity-100
                                         ${expanded ? "visible grid-rows-[1fr] opacity-100" : "invisible grid-rows-[0fr] opacity-0"}`}
                        >
                            <div data-lenis-prevent
                                 className="flex max-h-[calc(100dvh-9rem)] min-h-0 flex-col divide-y divide-primary/10
                                            overflow-y-auto px-2 lg:mt-4 lg:px-0"
                            >
                                {filterOptions.map(option => (
                                    <BaseButton
                                        key={option.id || "all"}
                                        title={option.title}
                                        onClick={() => {
                                            setExpanded(false)
                                            setTopicId(option.id)
                                            setResultPage(1)
                                            requestAnimationFrame(() => document.getElementById("article-list")?.scrollIntoView())
                                        }}
                                        ariaLabel={topicId === option.id ? t("selectedSuffix", { category: option.title }) : option.title}
                                        className={`flex shrink-0 items-center justify-between gap-3 px-3 py-3 text-s hover:text-accent
                                                    ${topicId === option.id ? "bg-accent/10 font-bold text-accent" : "text-primary-90"}`}
                                        icon={<span>{option.count}</span>}
                                    />
                                ))}
                            </div>
                        </div>
                    </aside>
                    <section id="article-list" className="scroll-mt-36 lg:col-start-1 lg:row-start-1">
                        <h2 aria-live="polite" className={heading}>
                            {filtering
                                ? t("resultsCount", { count: matches.length })
                                : featured
                                    ? t("moreArticles")
                                    : t("articlesHeading")}
                        </h2>
                        <div className="mt-6">
                            {rows.map(article => <ArticleRow key={article.slug} article={article} />)}
                            {!rows.length && !featured && (
                                <div className="py-8">
                                    <p>{t("noArticlesFound")}</p>
                                    <BaseButton
                                        title={t("clearFilters")}
                                        onClick={() => {
                                            setTopicId("")
                                            setQuery("")
                                        }}
                                        className="mt-4 text-accent underline"
                                    />
                                </div>
                            )}
                        </div>
                    </section>
                </div>
            </div>
            {total > 1 && (
                <nav aria-label={t("paginationAriaLabel")}
                     className="mb-8 flex flex-wrap justify-center gap-2 border-t border-primary/25 pt-6"
                >
                    {Array.from({ length: total }, (_, index) => index + 1).map(number => filtering ? (
                        <BaseButton
                            key={number}
                            title={String(number)}
                            ariaLabel={current === number
                                ? t("currentPageAriaLabel", { number })
                                : t("pageAriaLabel", { number })}
                            onClick={() => {
                                setResultPage(number)
                                document.getElementById("article-list")?.scrollIntoView()
                            }}
                            className={`size-11 border border-primary/25 font-bold hover:border-accent
                                        ${current === number ? "bg-accent text-b" : "text-primary"}`}
                        />
                    ) : (
                        <Link
                            key={number}
                            href={articlesHref(number)}
                            aria-label={t("pageAriaLabel", { number })}
                            aria-current={page === number ? "page" : undefined}
                            className="grid size-11 place-items-center rounded-lg border border-primary/25 font-bold
                                       hover:border-accent aria-[current=page]:bg-accent aria-[current=page]:text-b"
                        >
                            {number}
                        </Link>
                    ))}
                </nav>
            )}
        </main>
    )
}
