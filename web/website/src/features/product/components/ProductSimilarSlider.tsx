"use client"

import { Boxes } from "lucide-react"
import { useTranslations } from "next-intl"
import ProductBox from "@/components/Shared/General/ProductBox"
import SectionHeader from "@/components/Shared/General/SectionHeader"
import Slider from "@/components/Shared/General/Slider/Slider"
import type { ProductItem } from "@/features/products/products"
import type { MenuCategorySlug } from "@/lib/menuCategories"

type ProductSimilarSliderProps = {
    products: ProductItem[],
    categoryId: MenuCategorySlug,
    categoryTitle: string,
}

const SIMILAR_BREAKPOINTS = {
    480: { slidesPerView: 2, spaceBetween: 12 },
    768: { slidesPerView: 3, spaceBetween: 14 },
    1024: { slidesPerView: 4, spaceBetween: 16 },
    1440: { slidesPerView: 5, spaceBetween: 16 },
}

export default function ProductSimilarSlider(
    {
        products,
        categoryId,
        categoryTitle,
    }: ProductSimilarSliderProps
) {
    const t = useTranslations("product.similar")

    if (products.length === 0) return null

    return (
        <section aria-labelledby="similar-products-heading"
                 className="glass bg-primary-10/60 p-3.5 text-primary min-[420px]:p-4 md:p-6 lg:p-7"
        >
            <SectionHeader
                headingId="similar-products-heading"
                eyebrow={t("eyebrow")}
                title={t("title")}
                subtitle={t("subtitle", { category: categoryTitle })}
                href={`/products/?category=${categoryId}`}
                actionLabel={t("viewAll")}
                actionAriaLabel={t("viewAllAria", { category: categoryTitle })}
                icon={<Boxes className="size-4.5" />}
            />

            <div className="mt-5">
                <Slider
                    label={t("sliderLabel")}
                    effect="slide"
                    speed={550}
                    autoplayDelay={0}
                    slidesPerView={1.25}
                    spaceBetween={12}
                    breakpoints={SIMILAR_BREAKPOINTS}
                    navigation
                    pagination
                    paginationVariant="outside"
                >
                    {products.map(item => (
                        <ProductBox key={item.id} product={item} />
                    ))}
                </Slider>
            </div>
        </section>
    )
}
