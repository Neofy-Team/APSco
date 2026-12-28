import type { ProductItem } from "@/features/products/products"
import type { MenuCategory } from "@/lib/menuCategories"
import HomeAboutSection from "./components/HomeAboutSection"
import HomeBestSellers from "./components/HomeBestSellers"
import HomeContactSection from "./components/HomeContactSection"
import HomeFeaturedProduct from "./components/HomeFeaturedProduct"
import HomeHero from "./components/HomeHero"
import HomeProcessSection from "./components/HomeProcessSection"
import HomeProductsSection from "./components/HomeProductsSection"

type HomePageProps = {
    categories: MenuCategory[],
    previewProducts: ProductItem[],
}

export default function HomePage({ categories, previewProducts }: HomePageProps) {
    return (
        <main className="flex flex-col gap-y-3 md:gap-y-4">
            <HomeHero />
            <HomeProductsSection categories={categories} />
            <HomeFeaturedProduct />
            <HomeBestSellers products={previewProducts} />
            <HomeAboutSection />
            <HomeProcessSection />
            <HomeContactSection />
        </main>
    )
}
