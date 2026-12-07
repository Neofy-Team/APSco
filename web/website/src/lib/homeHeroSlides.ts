export type HomeHeroSlideItem = {
    id: string,
    image: string,
    imageAlt: string,
    imageClassName: string,
}

export const homeHeroSlides: HomeHeroSlideItem[] = [
    {
        id: "products",
        image: "/images/home-hero-products.webp",
        imageAlt: "A patient monitor, a stainless-steel espresso machine and a wooden construction crane toy",
        imageClassName: "object-cover object-[50%_center] md:object-contain",
    },
    {
        id: "espresso-detail",
        image: "/images/home-espresso-detail.webp",
        imageAlt: "Close-up of the controls, group head and portafilter on an espresso machine",
        imageClassName: "object-cover object-[61%_center]",
    },
    {
        id: "assembly",
        image: "/images/home-about-assembly.webp",
        imageAlt: "Hands adjusting a metal assembly with a precision screwdriver",
        imageClassName: "object-cover object-[58%_center]",
    },
]