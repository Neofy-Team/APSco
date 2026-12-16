"use client"

import { useState } from "react"
import { LayoutGrid, List } from "lucide-react"
import { useTranslations } from "next-intl"
import BaseButton from "@/components/Ui/BaseButton"
import type { MenuCategory } from "@/lib/menuCategories"
import SubcategoryCard from "./SubcategoryCard"
import type { SubcategoryViewMode } from "./SubcategoryCard"

type CategorySubcategoriesSectionProps = {
    category: MenuCategory,
}

export default function CategorySubcategoriesSection({ category }: CategorySubcategoriesSectionProps) {
    const t = useTranslations("categories.ui")
    const [viewMode, setViewMode] = useState<SubcategoryViewMode>("grid")

    const activeToggleClass = "bg-category text-b shadow-[0_6px_16px_-6px_color-mix(in_srgb,var(--category)_70%,transparent)]"
    const inactiveToggleClass = "text-primary-70 hover:bg-primary-30/60 hover:text-primary"
    const gridLayoutClass = viewMode === "grid"
        ? "grid-cols-1 min-[520px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
        : "grid-cols-1 min-[680px]:grid-cols-2 xl:grid-cols-3"

    return (
        <section aria-labelledby="subcategories-heading"
                 className="glass bg-primary-10/50 px-3.5 py-5 text-primary
                            bg-[radial-gradient(ellipse_at_50%_18%,color-mix(in_srgb,var(--primary-30)_45%,transparent),transparent_72%)]
                            min-[420px]:px-5 md:px-7 md:py-6 lg:px-8 lg:py-7"
        >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b
                            border-primary/10 pb-4"
            >
                <div>
                    <h2 id="subcategories-heading" className="sr-only">
                        {t("srHeading", { category: category.title })}
                    </h2>
                    <p className="text-s font-semibold text-primary-80 min-[420px]:text-m">
                        {t.rich("showingCount", {
                            count: category.items.length,
                            highlight: chunks => (
                                <span className="font-extrabold text-category">{chunks}</span>
                            ),
                        })}
                    </p>
                </div>

                <div role="group"
                     aria-label={t("viewToggleAria")}
                     className="inline-flex items-center gap-1 rounded-sm border
                                border-primary/25 bg-primary-20/60 p-1"
                >
                    <BaseButton
                        ariaLabel={t("gridView")}
                        ariaPressed={viewMode === "grid"}
                        onClick={() => setViewMode("grid")}
                        icon={<LayoutGrid aria-hidden="true" className="size-4" />}
                        className={`grid size-8.5 place-items-center transition-colors duration-200
                                    min-[420px]:size-9
                                    ${viewMode === "grid" ? activeToggleClass : inactiveToggleClass}`}
                    />

                    <BaseButton
                        ariaLabel={t("listView")}
                        ariaPressed={viewMode === "list"}
                        onClick={() => setViewMode("list")}
                        icon={<List aria-hidden="true" className="size-4" />}
                        className={`grid size-8.5 place-items-center transition-colors duration-200
                                    min-[420px]:size-9
                                    ${viewMode === "list" ? activeToggleClass : inactiveToggleClass}`}
                    />
                </div>
            </div>

            {category.items.length === 0 ? (
                <div className="py-14 text-center">
                    <p className="text-l font-bold text-primary">
                        {t("emptyTitle")}
                    </p>
                    <p className="mt-1 text-s text-primary-70">
                        {t("emptyDescription", { category: category.title })}
                    </p>
                </div>
            ) : (
                <ul className={`mt-4 grid gap-3 min-[420px]:mt-5 min-[420px]:gap-3.5 md:gap-4
                                ${gridLayoutClass}`}
                >
                    {category.items.map((item, index) => (
                        <SubcategoryCard
                            key={item.id}
                            item={item}
                            index={index}
                            viewMode={viewMode}
                        />
                    ))}
                </ul>
            )}
        </section>
    )
}
