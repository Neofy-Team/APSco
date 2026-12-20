import Image from "next/image"
import { ArrowRight, Clock3 } from "lucide-react"
import { useTranslations } from "next-intl"
import type { Article } from "@/features/articles/articles"
import { Link } from "@/i18n/navigation"

type ArticleCardProps = {
    article: Pick<Article, "slug" | "topic" | "title" | "summary" | "image" | "alt"> & {
        readingMinutes?: number,
    },
    className?: string,
}

export default function ArticleCard({ article, className = "" }: ArticleCardProps) {
    const t = useTranslations("articles.ui")
    const cutout = article.image.includes("home-category-")

    return (
        <article className={`group/article relative flex h-full min-w-0 flex-col justify-between
                             overflow-hidden rounded-sm border border-primary/15 bg-primary-20/50
                             p-3 transition-all duration-300 hover:-translate-y-0.5
                             hover:border-accent/40 hover:bg-primary-20/70 ${className}`}
        >
            <Link
                href={`/articles/${article.slug}/`}
                aria-label={article.title}
                className="absolute inset-0 z-10 rounded-sm focus-visible:ring-2
                           focus-visible:ring-accent/25 focus-visible:outline-none"
            />

            <div className="flex min-w-0 flex-col">
                <div className="relative isolate aspect-[16/10] w-full overflow-hidden rounded-sm
                                border border-primary/10 bg-primary-10/60"
                >
                    <span className="absolute top-2.5 start-2.5 z-20 rounded-sm border border-accent/40
                                     bg-primary-10/95 px-2.5 py-1 text-xs leading-none font-bold text-accent"
                    >
                        {article.topic}
                    </span>

                    <Image
                        src={article.image}
                        alt={article.alt}
                        fill
                        sizes="(min-width: 80rem) 24vw, (min-width: 48rem) 34vw, 88vw"
                        className={`transition-transform duration-500 ease-out group-hover/article:scale-105
                                    ${cutout ? "object-contain p-4" : "object-cover"}`}
                    />
                </div>

                <div className="mt-3.5 flex min-w-0 flex-col gap-y-2 px-0.5">
                    <h3 className="line-clamp-2 min-h-[2.7em] text-m leading-snug font-bold text-primary
                                   transition-colors duration-200 group-hover/article:text-accent"
                    >
                        {article.title}
                    </h3>

                    <p className="line-clamp-2 text-xs leading-relaxed text-primary-80 md:text-s">
                        {article.summary}
                    </p>
                </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-x-2 border-t border-primary/10
                            px-0.5 pt-3 text-xs"
            >
                {article.readingMinutes !== undefined ? (
                    <span className="inline-flex items-center gap-x-1.5 font-medium text-primary-70">
                        <Clock3 aria-hidden="true" className="size-3.5 text-accent" />
                        {t("readingTime", { minutes: article.readingMinutes })}
                    </span>
                ) : (
                    <span />
                )}

                <span className="inline-flex items-center gap-x-1.5 font-bold text-accent">
                    <span>{t("readArticle")}</span>
                    <ArrowRight
                        aria-hidden="true"
                        className="size-3.5 transition-transform duration-200
                                   group-hover/article:translate-x-0.5 rtl:rotate-180
                                   rtl:group-hover/article:-translate-x-0.5"
                    />
                </span>
            </div>
        </article>
    )
}
