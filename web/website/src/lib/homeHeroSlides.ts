export type HomeHeroSlideId = "products" | "espresso-detail" | "assembly"

export type HomeHeroSlideDefinition = {
    id: HomeHeroSlideId,
    image: string,
    imageClassName: string,
}

export const homeHeroSlides: HomeHeroSlideDefinition[] = [
    {
        id: "products",
        image: "/images/home-hero-products.webp",
        imageClassName: "object-cover object-[50%_center] md:object-contain",
    },
    {
        id: "espresso-detail",
        image: "/images/home-espresso-detail.webp",
        imageClassName: "object-cover object-[61%_center]",
    },
    {
        id: "assembly",
        image: "/images/home-about-assembly.webp",
        imageClassName: "object-cover object-[58%_center]",
    },
]
