import HomeAboutSection from "./components/HomeAboutSection"
import HomeContactSection from "./components/HomeContactSection"
import HomeFeaturedProduct from "./components/HomeFeaturedProduct"
import HomeHero from "./components/HomeHero"
import HomeProcessSection from "./components/HomeProcessSection"
import HomeProductsSection from "./components/HomeProductsSection"

export default function HomePage() {
    return (
        <main className="flex flex-col gap-y-3 md:gap-y-4">
            <HomeHero />
            <HomeProductsSection />
            <HomeFeaturedProduct />
            <HomeAboutSection />
            <HomeProcessSection />
            <HomeContactSection />
        </main>
    )
}
