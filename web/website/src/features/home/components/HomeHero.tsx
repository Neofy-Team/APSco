import Slider from "@/components/Shared/General/Slider/Slider"
import { homeHeroSlides } from "@/lib/homeHeroSlides"
import Image from "next/image"
import "./HomeHero.css"

export default function HomeHero() {
    return (
        <section className="glass home-hero w-full">
            <Slider label="Featured products" className="aspect-video w-full md:aspect-[3/1]">
                {homeHeroSlides.map((slide, index) => (
                    <Image
                        key={slide.id}
                        src={slide.image}
                        alt={slide.imageAlt}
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
