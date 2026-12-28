import { Flame } from "lucide-react"
import { getLocale, getTranslations } from "next-intl/server"
import ProductBox from "@/components/Shared/General/ProductBox"
import SectionHeader from "@/components/Shared/General/SectionHeader"
import Slider from "@/components/Shared/General/Slider/Slider"
import type { ProductItem } from "@/features/products/products"

type HomeBestSellersProps = {
    products: ProductItem[],
}

const breakpoints = {
    480: { slidesPerView: 1.8 },
    768: { slidesPerView: 2.7 },
    1024: { slidesPerView: 3.6 },
    1280: { slidesPerView: 4.5 },
    1536: { slidesPerView: 5.4 },
}

export default async function HomeBestSellers({ products }: HomeBestSellersProps) {
    if (!products.length) return null

    const [locale, t] = await Promise.all([getLocale(), getTranslations("home.bestSellers")])

    return (
        <section aria-labelledby="home-best-sellers"
                 className="glass flex min-w-0 flex-col gap-5 bg-primary-10/60 p-4 text-primary md:p-6 lg:p-7"
        >
            <SectionHeader
                className="max-md:[&_h2]:text-m max-md:[&_a]:px-2"
                headingId="home-best-sellers"
                title={t("title")}
                icon={<Flame className="size-5" />}
                href="/products/"
                actionLabel={t("viewAll")}
            />
            <Slider
                label={t("title")}
                effect="slide"
                speed={550}
                autoplayDelay={4000}
                reverseAutoplay={locale === "fa"}
                slidesPerView={1.15}
                spaceBetween={12}
                breakpoints={breakpoints}
                navigation
                loop
                pagination={false}
                slideClassName="h-auto!"
            >
                {products.map(product => (
                    <ProductBox key={product.id} product={product} />
                ))}
            </Slider>
        </section>
    )
}
