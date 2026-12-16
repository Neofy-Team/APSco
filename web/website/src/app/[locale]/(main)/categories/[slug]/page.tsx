import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getTranslations } from "next-intl/server"
import SubcategoriesPage from "@/features/categories/SubcategoriesPage"
import { buildLocaleAlternates, resolveStaticLocale } from "@/i18n/static"
import { getMenuCategories, getMenuCategoryBySlug, menuCategoryDefinitions } from "@/lib/menuCategories"

export const dynamicParams = false

type CategoryPageProps = {
    params: Promise<{ locale: string, slug: string }>,
}

export function generateStaticParams() {
    return menuCategoryDefinitions.map(category => ({
        slug: category.id,
    }))
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
    const { locale: rawLocale, slug } = await params
    const locale = resolveStaticLocale(rawLocale)
    const [t, category] = await Promise.all([
        getTranslations({ locale, namespace: "categories.meta" }),
        getMenuCategoryBySlug(slug),
    ])

    if (!category) {
        return {
            title: t("notFoundTitle"),
        }
    }

    return {
        title: t("subcategoriesTitle", { category: category.title }),
        description: category.description,
        alternates: buildLocaleAlternates(`/categories/${slug}/`),
        openGraph: {
            title: category.title,
            description: category.description,
            images: [{ url: category.image, alt: category.imageAlt }],
        },
    }
}

export default async function CategoryPage({ params }: CategoryPageProps) {
    const { locale, slug } = await params
    resolveStaticLocale(locale)
    const categories = await getMenuCategories()
    const category = categories.find(item => item.id === slug)

    if (!category) {
        notFound()
    }

    return <SubcategoriesPage category={category} categories={categories} />
}
