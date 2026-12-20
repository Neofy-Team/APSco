import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import ProductsPage from "@/features/products/ProductsPage"
import { getLocalizedProductsCatalogMeta } from "@/features/products/products"
import { buildLocaleAlternates, resolveStaticLocale } from "@/i18n/static"
import { getMenuCategories } from "@/lib/menuCategories"

type ProductsRouteProps = {
    params: Promise<{ locale: string }>,
}

export async function generateMetadata({ params }: ProductsRouteProps): Promise<Metadata> {
    const locale = resolveStaticLocale((await params).locale)
    const t = await getTranslations({ locale, namespace: "products.meta" })

    return {
        title: t("title"),
        description: t("description"),
        alternates: buildLocaleAlternates("/products/"),
    }
}

export default async function Products({ params }: ProductsRouteProps) {
    const locale = resolveStaticLocale((await params).locale)
    const [categories, catalogMeta] = await Promise.all([
        getMenuCategories(),
        getLocalizedProductsCatalogMeta(),
    ])

    return (
        <ProductsPage
            categories={categories}
            catalogMeta={catalogMeta}
            locale={locale}
        />
    )
}
