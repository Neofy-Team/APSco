import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getTranslations } from "next-intl/server"
import { getLocalizedArticlesData } from "@/features/articles/articles"
import ProductPage from "@/features/product/ProductPage"
import { getAllStaticProductIds, resolveProductDetail } from "@/features/product/product-detail"
import { getLocalizedProductsCatalogMeta } from "@/features/products/products"
import { buildLocaleAlternates, resolveStaticLocale } from "@/i18n/static"
import { getMenuCategories } from "@/lib/menuCategories"

export const dynamicParams = false

type ProductRouteProps = {
    params: Promise<{ locale: string, id: string }>,
}

export function generateStaticParams() {
    return getAllStaticProductIds().map(id => ({ id }))
}

async function loadProductRouteData(localeParam: string, id: string) {
    const locale = resolveStaticLocale(localeParam)
    const [categories, catalogMeta, articlesData] = await Promise.all([
        getMenuCategories(),
        getLocalizedProductsCatalogMeta(),
        getLocalizedArticlesData(),
    ])

    const detail = resolveProductDetail(
        id,
        categories,
        catalogMeta,
        articlesData.articles,
        locale
    )

    if (!detail) notFound()

    return { locale, detail }
}

export async function generateMetadata({ params }: ProductRouteProps): Promise<Metadata> {
    const { locale: rawLocale, id } = await params
    const { locale, detail } = await loadProductRouteData(rawLocale, id)
    const t = await getTranslations({ locale, namespace: "product.meta" })
    const { product } = detail

    const description = t("descriptionTemplate", {
        title: product.title,
        subtitle: product.subtitle,
        brand: product.brandTitle,
        category: product.categoryTitle,
    })

    return {
        title: product.title,
        description,
        alternates: buildLocaleAlternates(`/product/${id}/`),
        openGraph: {
            title: product.title,
            description,
            type: "website",
            images: [{ url: product.image, alt: product.imageAlt }],
        },
        twitter: {
            card: "summary_large_image",
            title: product.title,
            description,
            images: [product.image],
        },
    }
}

export default async function Product({ params }: ProductRouteProps) {
    const { locale: rawLocale, id } = await params
    const { locale, detail } = await loadProductRouteData(rawLocale, id)

    return <ProductPage detail={detail} locale={locale} />
}
