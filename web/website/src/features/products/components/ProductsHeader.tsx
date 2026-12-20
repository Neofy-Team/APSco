"use client"

import { ArrowUpRight, Layers } from "lucide-react"
import { useTranslations } from "next-intl"
import Breadcrumb from "@/components/Shared/General/Breadcrumb"
import type { BreadcrumbItem } from "@/components/Shared/General/Breadcrumb"
import type { AppLocale } from "@/i18n/routing"
import { Link } from "@/i18n/navigation"
import type { MenuCategory, MenuCategoryItem, MenuCategorySlug } from "@/lib/menuCategories"
import { formatLocalizedNumber } from "../price-range"

type ProductsHeaderProps = {
    categories: MenuCategory[],
    activeCategory?: MenuCategory,
    activeSubcategory?: MenuCategoryItem,
    searchQuery?: string,
    totalCount: number,
    locale: AppLocale,
    onSelectCategory: (categoryId?: MenuCategorySlug) => void,
}

export default function ProductsHeader(
    {
        categories,
        activeCategory,
        activeSubcategory,
        searchQuery,
        totalCount,
        locale,
        onSelectCategory,
    }: ProductsHeaderProps
) {
    const tHeader = useTranslations("products.header")
    const tToolbar = useTranslations("products.toolbar")
    const tBreadcrumbs = useTranslations("common.breadcrumbs")
    const tCategoriesUi = useTranslations("categories.ui")

    const breadcrumbItems: BreadcrumbItem[] = (() => {
        if (activeCategory && activeSubcategory) {
            return [
                { label: tBreadcrumbs("products"), href: "/products/" },
                { label: activeCategory.title, href: activeCategory.href },
                { label: activeSubcategory.title },
            ]
        }

        if (activeCategory) {
            return [
                { label: tBreadcrumbs("products"), href: "/products/" },
                { label: activeCategory.title },
            ]
        }

        return [
            { label: tBreadcrumbs("products") },
        ]
    })()

    const pageTitle = activeSubcategory
        ? activeSubcategory.title
        : activeCategory
            ? activeCategory.title
            : searchQuery
                ? tHeader("searchResultsTitle", { query: searchQuery })
                : tHeader("allProductsTitle")

    const pageDescription = activeSubcategory
        ? `${activeSubcategory.subtitle} — ${activeCategory?.tagline ?? ""}`
        : activeCategory
            ? activeCategory.description
            : tHeader("allProductsDescription")

    const badgeLabel = activeSubcategory
        ? tHeader("subcategoryBadge")
        : activeCategory
            ? tHeader("categoryBadge")
            : tHeader("eyebrow")

    const formattedCount = formatLocalizedNumber(totalCount, locale)

    return (
        <header className="glass bg-primary-10/60 px-3.5 pt-4 pb-4 text-primary
                           bg-[radial-gradient(ellipse_at_82%_38%,color-mix(in_srgb,var(--accent-shades-20)_32%,transparent),transparent_70%)]
                           rtl:bg-[radial-gradient(ellipse_at_18%_38%,color-mix(in_srgb,var(--accent-shades-20)_32%,transparent),transparent_70%)]
                           min-[420px]:px-5 md:px-7 md:pt-6 md:pb-5 lg:px-8"
        >
            <Breadcrumb items={breadcrumbItems} />

            <div className="mt-4 flex flex-col gap-y-4 lg:mt-5 lg:flex-row lg:items-end lg:justify-between lg:gap-x-8">
                <div className="min-w-0 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2">
                        {activeCategory && (
                            <span className="rounded-sm bg-accent px-2 py-0.5 text-xs
                                             leading-tight font-extrabold text-b"
                            >
                                {activeCategory.number}
                            </span>
                        )}

                        <span className="inline-flex items-center gap-x-1.5 text-xs leading-tight
                                         font-bold text-accent md:text-s"
                        >
                            <Layers aria-hidden="true" className="size-3.5 shrink-0" />
                            {badgeLabel}
                        </span>
                    </div>

                    <h1 id="products-page-title"
                        className="mt-2 text-2xl leading-tight font-extrabold tracking-tight
                                   wrap-break-word md:text-3xl"
                    >
                        {pageTitle}
                    </h1>

                    <p className="mt-2 max-w-[62ch] text-s leading-relaxed text-primary-80 md:text-m">
                        {pageDescription}
                    </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <span aria-live="polite"
                          className="rounded-sm border border-accent/25 bg-accent/10 px-3
                                     py-1.5 text-xs font-bold text-accent tabular-nums"
                    >
                        {tToolbar("totalCount", { count: formattedCount })}
                    </span>

                    {activeCategory && (
                        <Link
                            href={activeCategory.href}
                            className="inline-flex items-center gap-x-1.5 rounded-sm border
                                       border-primary/25 bg-primary-20/60 px-3 py-1.5 text-xs
                                       font-bold text-primary-90 transition-colors duration-200
                                       hover:border-accent hover:text-accent
                                       focus-visible:ring-2 focus-visible:ring-accent/25
                                       focus-visible:outline-none"
                        >
                            <span>{tHeader("backToCategory", { category: activeCategory.title })}</span>
                            <ArrowUpRight aria-hidden="true" className="size-3.5 shrink-0 rtl:-scale-x-100" />
                        </Link>
                    )}
                </div>
            </div>

            <nav aria-label={tCategoriesUi("categoriesNavAria")}
                 className="mt-5 border-t border-primary/10 pt-4 md:mt-6"
            >
                <ul className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-2
                               md:grid-cols-3 xl:grid-cols-6"
                >
                    {categories.map(category => {
                        const isSelected = activeCategory?.id === category.id
                        const pillStateClass = isSelected
                            ? "border-accent bg-accent font-extrabold text-b shadow-[0_10px_24px_-10px_color-mix(in_srgb,var(--accent)_65%,transparent)]"
                            : "border-primary/10 bg-primary-20/50 font-bold text-primary-80 hover:border-accent/40 hover:bg-primary-20/70 hover:text-primary"

                        return (
                            <li key={category.id} className="min-w-0">
                                <button type="button"
                                        aria-pressed={isSelected}
                                        onClick={() => onSelectCategory(isSelected ? undefined : category.id)}
                                        className={`flex h-full w-full min-w-0 cursor-pointer items-center
                                                    gap-x-2 rounded-[.2rem] border px-3 py-2 text-start
                                                    text-xs leading-snug transition-colors duration-200
                                                    focus-visible:ring-2 focus-visible:ring-accent/25
                                                    focus-visible:outline-none ${pillStateClass}`}
                                >
                                    <span className={`shrink-0 ${isSelected ? "text-b" : "text-accent"}`}>
                                        {category.number}
                                    </span>
                                    <span className="min-w-0 wrap-break-word">
                                        {category.title}
                                    </span>
                                </button>
                            </li>
                        )
                    })}
                </ul>
            </nav>
        </header>
    )
}
