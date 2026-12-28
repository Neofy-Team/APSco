import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import HomePage from "@/features/home/HomePage"
import { buildStoreProducts, getLocalizedProductsCatalogMeta } from "@/features/products/products"
import { buildLocaleAlternates, resolveStaticLocale } from "@/i18n/static"
import { getMenuCategories } from "@/lib/menuCategories"

const previewProductIds = new Set([
    "espresso-machines-1-v1",
    "espresso-machines-2-v2",
    "industrial-devices-1-v1",
    "speakers-2-v2",
    "learning-kits-5-v2",
    "learning-kits-10-v1",
    "medical-equipment-1-v1",
    "electronic-boards-1-v1",
])

type HomeRouteProps = {
    params: Promise<{ locale: string }>,
}

export async function generateMetadata({ params }: HomeRouteProps): Promise<Metadata> {
    const locale = resolveStaticLocale((await params).locale)
    const t = await getTranslations({ locale, namespace: "home.meta" })

    return {
        title: {
            absolute: t("title"),
        },
        description: t("description"),
        alternates: buildLocaleAlternates("/"),
    }
}

export default async function Home({ params }: HomeRouteProps) {
    const locale = resolveStaticLocale((await params).locale)
    const [categories, catalogMeta] = await Promise.all([
        getMenuCategories(),
        getLocalizedProductsCatalogMeta(),
    ])
    const previewProducts = buildStoreProducts(categories, catalogMeta, locale, previewProductIds)

    return <HomePage categories={categories} previewProducts={previewProducts} />
}
