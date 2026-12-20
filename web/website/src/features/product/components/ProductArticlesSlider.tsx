"use client"

import { BookOpenText } from "lucide-react"
import { useTranslations } from "next-intl"
import ArticleCard from "@/components/Shared/General/ArticleCard"
import SectionHeader from "@/components/Shared/General/SectionHeader"
import Slider from "@/components/Shared/General/Slider/Slider"
import type { ProductArticlePreview } from "../product-detail"

type ProductArticlesSliderProps = {
    articles: ProductArticlePreview[],
}

const ARTICLES_BREAKPOINTS = {
    540: { slidesPerView: 2, spaceBetween: 14 },
    960: { slidesPerView: 3, spaceBetween: 16 },
    1360: { slidesPerView: 4, spaceBetween: 16 },
}

export default function ProductArticlesSlider({ articles }: ProductArticlesSliderProps) {
    const t = useTranslations("product.articles")

    if (articles.length === 0) return null

    return (
        <section aria-labelledby="product-articles-heading"
                 className="glass bg-primary-10/60 p-3.5 text-primary min-[420px]:p-4 md:p-6 lg:p-7"
        >
            <SectionHeader
                headingId="product-articles-heading"
                eyebrow={t("eyebrow")}
                title={t("title")}
                subtitle={t("subtitle")}
                href="/articles/"
                actionLabel={t("viewAll")}
                actionAriaLabel={t("viewAllAria")}
                icon={<BookOpenText className="size-4.5" />}
            />

            <div className="mt-5">
                <Slider
                    label={t("sliderLabel")}
                    effect="slide"
                    speed={550}
                    autoplayDelay={0}
                    slidesPerView={1.15}
                    spaceBetween={12}
                    breakpoints={ARTICLES_BREAKPOINTS}
                    navigation
                    pagination
                    paginationVariant="outside"
                >
                    {articles.map(article => (
                        <ArticleCard key={article.slug} article={article} />
                    ))}
                </Slider>
            </div>
        </section>
    )
}
