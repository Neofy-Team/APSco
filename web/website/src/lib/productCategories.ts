import { getTranslations } from "next-intl/server"

export type HomeProductCategoryId =
    | "medical-products"
    | "espresso-machines"
    | "learning-kits"
    | "toys"
    | "home-essentials"
    | "office-equipment"

export type HomeProductCategory = {
    id: HomeProductCategoryId,
    number: string,
    title: string,
    image: string,
    imageAlt: string,
    imageHeight: string,
}

type HomeProductCategoryDefinition = {
    id: HomeProductCategoryId,
    number: string,
    image: string,
    imageHeight: string,
}

export const homeProductCategoryDefinitions: HomeProductCategoryDefinition[] = [
    {
        id: "medical-products",
        number: "01",
        image: "/images/home-category-medical.webp",
        imageHeight: "h-[86%]",
    },
    {
        id: "espresso-machines",
        number: "02",
        image: "/images/home-category-espresso.webp",
        imageHeight: "h-full",
    },
    {
        id: "learning-kits",
        number: "03",
        image: "/images/home-category-learning.webp",
        imageHeight: "h-[82%]",
    },
    {
        id: "toys",
        number: "04",
        image: "/images/home-category-toys.webp",
        imageHeight: "h-[91%]",
    },
    {
        id: "home-essentials",
        number: "05",
        image: "/images/home-category-home.webp",
        imageHeight: "h-[93%]",
    },
    {
        id: "office-equipment",
        number: "06",
        image: "/images/home-category-office.webp",
        imageHeight: "h-[96%]",
    },
]

export async function getHomeProductCategories(): Promise<HomeProductCategory[]> {
    const t = await getTranslations("home.products")

    return homeProductCategoryDefinitions.map(item => ({
        ...item,
        title: t(`items.${item.id}.title`),
        imageAlt: t(`items.${item.id}.imageAlt`),
    }))
}
