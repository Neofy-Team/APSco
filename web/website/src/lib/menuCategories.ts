import type { useTranslations } from "next-intl"
import { getTranslations } from "next-intl/server"

export type MenuCategorySlug =
    | "espresso-machines"
    | "industrial-devices"
    | "speakers"
    | "learning-kits"
    | "medical-equipment"
    | "electronic-boards"

export type MenuCategoryItem = {
    id: string,
    title: string,
    subtitle: string,
    href: string,
    image: string,
    imageAlt: string,
}

export type MenuCategory = {
    id: MenuCategorySlug,
    number: string,
    title: string,
    tagline: string,
    description: string,
    href: string,
    image: string,
    imageAlt: string,
    items: MenuCategoryItem[],
}

type CategoryImageKey = "espresso" | "industrial" | "speakers" | "learning" | "robotics" | "medical" | "boards"

const categoryImageSources: Record<CategoryImageKey, string> = {
    espresso: "/images/home-category-espresso.webp",
    industrial: "/images/home-category-industrial.webp",
    speakers: "/images/home-category-speakers.webp",
    learning: "/images/home-category-learning.webp",
    robotics: "/images/home-category-toys.webp",
    medical: "/images/home-category-medical.webp",
    boards: "/images/home-category-boards.webp",
}

const subcategoryKeys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"] as const

type MenuCategoryDefinition = {
    id: MenuCategorySlug,
    number: string,
    heroImageKey: CategoryImageKey,
    itemImageKeys: CategoryImageKey[],
}

export const menuCategoryDefinitions: MenuCategoryDefinition[] = [
    {
        id: "espresso-machines",
        number: "01",
        heroImageKey: "espresso",
        itemImageKeys: ["espresso"],
    },
    {
        id: "industrial-devices",
        number: "02",
        heroImageKey: "industrial",
        itemImageKeys: ["industrial", "medical"],
    },
    {
        id: "speakers",
        number: "03",
        heroImageKey: "speakers",
        itemImageKeys: ["speakers"],
    },
    {
        id: "learning-kits",
        number: "04",
        heroImageKey: "learning",
        itemImageKeys: ["learning", "robotics"],
    },
    {
        id: "medical-equipment",
        number: "05",
        heroImageKey: "medical",
        itemImageKeys: ["medical"],
    },
    {
        id: "electronic-boards",
        number: "06",
        heroImageKey: "boards",
        itemImageKeys: ["boards"],
    },
]

export const MEGA_MENU_PREVIEW_COUNT = 6

export async function getMenuCategories(): Promise<MenuCategory[]> {
    return buildMenuCategories(await getTranslations("categories"))
}

export function buildMenuCategories(t: ReturnType<typeof useTranslations<"categories">>): MenuCategory[] {
    return menuCategoryDefinitions.map(definition => {
        const items: MenuCategoryItem[] = subcategoryKeys.map((itemKey, index) => {
            const imageKey = definition.itemImageKeys[index % definition.itemImageKeys.length]
            const title = t(`catalog.${definition.id}.items.${itemKey}.title`)
            const subtitle = t(`catalog.${definition.id}.items.${itemKey}.subtitle`)
            const label = t(`imageLabels.${imageKey}`)

            const subcategoryId = `${definition.id}-${index + 1}`

            return {
                id: subcategoryId,
                title,
                subtitle,
                href: `/products/?category=${definition.id}&subcategory=${subcategoryId}`,
                image: categoryImageSources[imageKey],
                imageAlt: `${title} — ${label}`,
            }
        })

        return {
            id: definition.id,
            number: definition.number,
            title: t(`catalog.${definition.id}.title`),
            tagline: t(`catalog.${definition.id}.tagline`),
            description: t(`catalog.${definition.id}.description`),
            href: `/categories/${definition.id}`,
            image: categoryImageSources[definition.heroImageKey],
            imageAlt: t(`catalog.${definition.id}.imageAlt`),
            items,
        }
    })
}

export async function getMenuCategoryBySlug(slug: string): Promise<MenuCategory | undefined> {
    const categories = await getMenuCategories()
    return categories.find(category => category.id === slug)
}
