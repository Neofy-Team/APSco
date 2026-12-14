import type { Metadata } from "next"
import { notFound } from "next/navigation"
import SubcategoriesPage from "@/features/categories/SubcategoriesPage"
import { getMenuCategoryBySlug, menuCategories } from "@/lib/menuCategories"

type CategoryPageProps = {
    params: Promise<{ slug: string }>,
}

export function generateStaticParams() {
    return menuCategories.map(category => ({
        slug: category.id,
    }))
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
    const { slug } = await params
    const category = getMenuCategoryBySlug(slug)

    if (!category) {
        return {
            title: "Category Not Found | APSco",
        }
    }

    return {
        title: `${category.title} Subcategories | APSco`,
        description: category.description,
        openGraph: {
            title: `${category.title} | APSco`,
            description: category.description,
            images: [{ url: category.image, alt: category.imageAlt }],
        },
    }
}

export default async function CategoryPage({ params }: CategoryPageProps) {
    const { slug } = await params
    const category = getMenuCategoryBySlug(slug)

    if (!category) {
        notFound()
    }

    return <SubcategoriesPage category={category} categories={menuCategories} />
}
