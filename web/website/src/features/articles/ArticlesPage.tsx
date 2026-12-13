"use client"

import { useState } from "react"
import Link from "next/link"
import { Search } from "lucide-react"
import BaseButton from "@/components/Ui/BaseButton"
import BaseInput from "@/components/Ui/BaseInput"
import ArticleRow from "./components/ArticleRow"
import { articles, articlesHref, pageSize } from "./articles"

const topics = Array.from(new Set(articles.map(article => article.topic)))
const heading = "border-s-3 border-accent ps-3 text-xl leading-tight font-bold"

export default function ArticlesPage({ page = 1 }: { page?: number }) {
    const [query, setQuery] = useState("")
    const [topic, setTopic] = useState("")
    const [resultPage, setResultPage] = useState(1)
    const search = query.trim().toLowerCase()
    const filtering = Boolean(search || topic)
    const matches = articles.filter(article =>
        (!topic || topic === article.topic) &&
        [article.title, article.summary, article.topic].some(value => value.toLowerCase().includes(search))
    )
    const total = Math.ceil(matches.length / pageSize)
    const current = filtering ? resultPage : page
    const featured = !filtering && page === 1 ? articles[0] : undefined
    const rows = matches.slice(featured ? 1 : (current - 1) * pageSize, current * pageSize)

    return (
        <main className="glass overflow-clip! bg-primary-10/70 text-primary">
            <header className="bg-radial-[ellipse_at_top] from-accent-shades-30 to-transparent px-5 py-10 md:py-14">
                <h1 className="text-center text-3xl font-extrabold tracking-tight">APSco Articles</h1>
                <BaseInput
                    type="search"
                    aria-label="Search articles"
                    placeholder="Search articles..."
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
                        <h2 className={heading}>Latest article</h2>
                        <div className="mt-6">
                            <ArticleRow article={featured} featured />
                        </div>
                    </section>
                )}
                <div className="grid min-w-0 grid-cols-1 gap-8 lg:grid-cols-[1fr_25%] lg:gap-14">
                    <aside data-lenis-prevent
                           className="sticky top-14 z-10 self-start bg-primary-10/95 px-2 py-2
                                      lg:top-32 lg:col-start-2 lg:row-start-1 lg:max-h-[calc(100dvh-9rem)]
                                      lg:overflow-y-auto lg:bg-transparent lg:p-0"
                    >
                        <h2 className={`sr-only lg:not-sr-only ${heading}`}>Categories</h2>
                        <div className="flex gap-2 overflow-x-auto lg:mt-4 lg:flex-col lg:gap-0 lg:divide-y lg:divide-primary/10">
                            {["", ...topics].map(name => (
                                <BaseButton
                                    key={name}
                                    title={name || "All categories"}
                                    onClick={() => {
                                        setTopic(name)
                                        setResultPage(1)
                                        document.getElementById("article-list")?.scrollIntoView()
                                    }}
                                    ariaLabel={`${name || "All categories"}${topic === name ? ", selected" : ""}`}
                                    className={`flex shrink-0 items-center justify-between gap-3 px-3 py-3 text-s hover:text-accent
                                                ${topic === name ? "bg-accent/10 font-bold text-accent" : "text-primary-90"}`}
                                    icon={<span>{name ? articles.filter(item => item.topic === name).length : articles.length}</span>}
                                />
                            ))}
                        </div>
                    </aside>
                    <section id="article-list" className="scroll-mt-36 lg:col-start-1 lg:row-start-1">
                        <h2 aria-live="polite" className={heading}>
                            {filtering ? `Results (${matches.length})` : featured ? "More articles" : "Articles"}
                        </h2>
                        <div className="mt-6">
                            {rows.map(article => <ArticleRow key={article.slug} article={article} />)}
                            {!rows.length && !featured && (
                                <div className="py-8">
                                    <p>No articles found.</p>
                                    <BaseButton
                                        title="Clear filters"
                                        onClick={() => {
                                            setTopic("")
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
                <nav aria-label="Article pages" className="mb-8 flex flex-wrap justify-center gap-2 border-t border-primary/25 pt-6">
                    {Array.from({ length: total }, (_, index) => index + 1).map(number => filtering ? (
                        <BaseButton
                            key={number}
                            title={String(number)}
                            ariaLabel={`Page ${number}${current === number ? ", current" : ""}`}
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
                            aria-label={`Page ${number}`}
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
