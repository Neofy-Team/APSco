import type { MenuCategory } from "@/lib/menuCategories"
import CategoryHeroSection from "./components/CategoryHeroSection"
import CategorySubcategoriesSection from "./components/CategorySubcategoriesSection"

type SubcategoriesPageProps = {
    category: MenuCategory,
    categories: MenuCategory[],
}

export default function SubcategoriesPage({ category, categories }: SubcategoriesPageProps) {
    return (
        <main data-category={category.id}
              className="flex flex-col gap-y-3 md:gap-y-4"
        >
            <CategoryHeroSection category={category} categories={categories} />
            <CategorySubcategoriesSection category={category} />
        </main>
    )
}
