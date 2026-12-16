import Image from "next/image"
import { ArrowRight } from "lucide-react"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import type { Article } from "../articles"

type ArticleRowProps = {
    article: Omit<Article, "body">,
    featured?: boolean,
}

export default function ArticleRow({ article, featured = false }: ArticleRowProps) {
    const t = useTranslations("articles.ui")
    const cutout = article.image.includes("home-category-")

    return (
        <article className={featured ? "" : "border-b border-primary/10 py-6 first:pt-0 last:border-0"}>
            <Link
                href={`/articles/${article.slug}/`}
                aria-label={article.title}
                className={`group grid items-center gap-5 rounded-lg focus-visible:outline-2 focus-visible:outline-accent
                            ${featured ? "md:grid-cols-[46%_1fr] md:gap-10" : "sm:grid-cols-[34%_1fr]"}`}
            >
                <div className={`relative overflow-hidden rounded-lg bg-primary-10/50
                                 ${featured ? "aspect-video" : "aspect-video sm:aspect-[4/3]"}`}
                >
                    <Image
                        src={article.image}
                        alt={article.alt}
                        fill
                        preload={featured}
                        sizes={featured ? "(min-width: 48rem) 42vw, 90vw" : "(min-width: 40rem) 24vw, 90vw"}
                        className={`motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105
                                    ${cutout ? "object-contain p-4" : "object-cover"}`}
                    />
                </div>
                <div>
                    <p className="text-s font-semibold text-accent">{article.topic}</p>
                    <h3 className={`mt-2 font-bold tracking-tight text-balance group-hover:text-accent-tints-40
                                    ${featured ? "text-2xl leading-tight" : "text-xl leading-snug"}`}
                    >
                        {article.title}
                    </h3>
                    <p className={`mt-3 leading-relaxed text-primary-90 ${featured ? "text-m" : "text-s"}`}>
                        {article.summary}
                    </p>
                    <span className={`inline-flex items-center gap-2 text-s font-bold
                                      ${featured
                                          ? "mt-6 rounded-sm bg-accent px-5 py-3 text-b group-hover:bg-accent-tints-40"
                                          : "mt-4 text-accent group-hover:underline"
                                      }`}
                    >
                        {t("readArticle")}
                        <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
                    </span>
                </div>
            </Link>
        </article>
    )
}
