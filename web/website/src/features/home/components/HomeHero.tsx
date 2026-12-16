import Image from "next/image"
import { getTranslations } from "next-intl/server"
import Slider from "@/components/Shared/General/Slider/Slider"
import { homeHeroSlides } from "@/lib/homeHeroSlides"
import "./HomeHero.css"

export default async function HomeHero() {
    const t = await getTranslations("home.hero")

    return (
        <section className="glass home-hero w-full">
            <Slider label={t("sliderLabel")} className="aspect-[4/5] w-full md:aspect-[3/1]">
                {homeHeroSlides.map((slide, index) => (
                    <Image
                        key={slide.id}
                        src={slide.image}
                        alt={t(`slides.${slide.id}`)}
                        fill
                        sizes="100vw"
                        loading={index === 0 ? "eager" : "lazy"}
                        fetchPriority={index === 0 ? "high" : "auto"}
                        className={slide.imageClassName}
                    />
                ))}
            </Slider>
        </section>
    )
}
