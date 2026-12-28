import { ArrowRight } from "lucide-react"
import { getTranslations } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import type { MenuCategory } from "@/lib/menuCategories"
import HomeProductCard from "./HomeProductCard"

type HomeProductsSectionProps = {
    categories: MenuCategory[],
}

export default async function HomeProductsSection({ categories }: HomeProductsSectionProps) {
    const t = await getTranslations("home.products")

    return (
        <section id="our-products"
                 tabIndex={-1}
                 aria-labelledby="home-products-title"
                 className="glass scroll-mt-16 bg-primary-10/50 px-5 py-6 text-primary
                            bg-[radial-gradient(ellipse_at_48%_72%,var(--primary-30),transparent_78%)]
                            md:scroll-mt-18 md:px-[4.25%] lg:scroll-mt-28 lg:px-[3.2%] lg:py-7"
        >
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="text-start">
                    <p className="text-xs leading-snug font-bold text-accent md:text-s">
                        {t("eyebrow")}
                    </p>
                    <h2 id="home-products-title"
                        className="mt-1 text-2xl leading-tight font-extrabold tracking-tight md:text-3xl"
                    >
                        {t("title")}
                    </h2>
                    <p className="mt-1 text-xs leading-snug font-bold text-accent md:text-s">
                        {t("madeBy")}
                    </p>
                </div>

                <Link
                    href="/products"
                    className="inline-flex w-fit items-center gap-1.5 text-xs font-bold
                               underline underline-offset-6 transition-colors duration-200
                               hover:text-accent md:text-s"
                >
                    <span>{t("allProducts")}</span>
                    <ArrowRight aria-hidden="true" className="size-[1.15em] shrink-0 rtl:rotate-180" />
                </Link>
            </div>

            <ul className="mt-5 grid gap-x-5 gap-y-4 min-[480px]:grid-cols-2
                           md:mx-[2.5%] md:mt-6 md:grid-cols-3
                           md:gap-x-[clamp(1.5rem,5vw,5.25rem)] md:gap-y-5"
            >
                {categories.map(category => (
                    <HomeProductCard key={category.id} category={category} />
                ))}
            </ul>
        </section>
    )
}
