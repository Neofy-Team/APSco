import Image from "next/image"
import { ArrowLeft, ChevronRight, Clock3, List } from "lucide-react"
import { getTranslations } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import { articlesHref } from "./articles"
import type { Article } from "./articles"
import ArticleRow from "./components/ArticleRow"

type ArticleDetailPageProps = {
    article: Article,
    related: Article[],
    page: number,
}

export default async function ArticleDetailPage({ article, related, page }: ArticleDetailPageProps) {
    const [tBreadcrumbs, tUi] = await Promise.all([
        getTranslations("common.breadcrumbs"),
        getTranslations("articles.ui"),
    ])

    const words = [article.summary, ...article.body.map(section => section.text)].join(" ").trim().split(/\s+/)
    const minutes = Math.max(1, Math.ceil(words.length / 200))
    const cutout = article.image.includes("home-category-")

    const contents = (
        <ol className="mt-4 space-y-3 border-s border-primary/25 ps-4 text-s leading-relaxed text-primary-90">
            {article.body.map(({ heading }, index) => (
                <li key={heading}>
                    <a href={`#section-${index + 1}`} className="block hover:text-accent hover:underline">
                        {heading}
                    </a>
                </li>
            ))}
        </ol>
    )

    return (
        <main className="glass overflow-clip! bg-primary-10/70 text-primary">
            <div className="mx-auto max-w-7xl px-5 py-7 md:px-12 md:py-10">
                <nav aria-label={tBreadcrumbs("ariaLabel")}
                     className="flex items-center gap-2 text-s text-primary-90"
                >
                    <Link href="/" className="hover:text-accent">{tBreadcrumbs("home")}</Link>
                    <ChevronRight aria-hidden="true" className="size-4 shrink-0 rtl:rotate-180" />
                    <Link href={articlesHref(page)} className="hover:text-accent">{tBreadcrumbs("articles")}</Link>
                    <ChevronRight aria-hidden="true" className="size-4 shrink-0 rtl:rotate-180" />
                    <span aria-current="page" className="truncate">{article.title}</span>
                </nav>

                <article>
                    <header className="mx-auto my-7 max-w-4xl text-center md:my-10">
                        <p className="inline-block rounded-full bg-accent/10 px-4 py-1.5 text-s font-semibold text-accent">
                            {article.topic}
                        </p>
                        <h1 className="mt-4 text-3xl leading-tight font-extrabold tracking-tight text-balance">
                            {article.title}
                        </h1>
                        <p className="mt-4 flex items-center justify-center gap-2 text-s text-primary-90">
                            <Clock3 aria-hidden="true" className="size-4 text-accent" />
                            {tUi("readingTime", { minutes })}
                        </p>
                    </header>

                    <div className="relative mx-auto aspect-video max-w-5xl overflow-hidden rounded-2xl
                                    bg-radial from-primary-40 to-primary-10 md:aspect-[2.4/1]"
                    >
                        <Image
                            src={article.image}
                            alt={article.alt}
                            fill
                            preload
                            sizes="(min-width: 72rem) 64rem, 92vw"
                            className={cutout ? "object-contain p-5 md:p-9" : "object-cover"}
                        />
                    </div>

                    <div className="mt-8 grid gap-8 lg:mt-12 lg:grid-cols-[1fr_25%] lg:gap-14">
                        <div>
                            <p className="rounded-lg border-s-4 border-accent bg-accent/10 p-5 text-l leading-relaxed md:p-7">
                                {article.summary}
                            </p>
                            <details className="mt-5 rounded-lg border border-primary/25 p-4 lg:hidden">
                                <summary className="cursor-pointer font-bold">{tUi("inThisArticle")}</summary>
                                {contents}
                            </details>
                            {article.body.map(({ heading, text }, index) => (
                                <section key={heading} id={`section-${index + 1}`} className="mt-9 scroll-mt-36">
                                    <h2 className="text-xl leading-snug font-bold">{heading}</h2>
                                    <p className="mt-3 text-l leading-loose text-primary-90">{text}</p>
                                </section>
                            ))}
                        </div>
                        <nav aria-label={tUi("inThisArticle")}
                             className="sticky top-32 hidden self-start rounded-xl border border-primary/25
                                        bg-primary-10/50 p-6 lg:block"
                        >
                            <h2 className="flex items-center gap-2 font-bold">
                                <List aria-hidden="true" className="size-5 text-accent" />
                                {tUi("inThisArticle")}
                            </h2>
                            {contents}
                        </nav>
                    </div>
                </article>

                <Link
                    href={articlesHref(page)}
                    className="mt-10 inline-flex items-center gap-2 py-2 text-s font-bold text-accent hover:underline"
                >
                    <ArrowLeft aria-hidden="true" className="size-4 rtl:rotate-180" />
                    {tUi("backToArticles")}
                </Link>
                {related.length > 0 && (
                    <section className="mt-8 border-t border-primary/25 pt-8">
                        <h2 className="mb-6 border-s-3 border-accent ps-3 text-xl font-bold">
                            {tUi("relatedArticles")}
                        </h2>
                        {related.map(item => <ArticleRow key={item.slug} article={item} />)}
                    </section>
                )}
            </div>
        </main>
    )
}
