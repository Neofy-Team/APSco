"use client"

import { PackageSearch, RotateCcw } from "lucide-react"
import { useTranslations } from "next-intl"
import ProductBox, { ProductBoxSkeleton } from "@/components/Shared/General/ProductBox"
import BaseButton from "@/components/Ui/BaseButton"
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll"
import type { AppLocale } from "@/i18n/routing"
import { formatLocalizedNumber } from "../price-range"
import { PRODUCTS_PAGE_SIZE, type ProductItem } from "../products"

type ProductsGridProps = {
    products: ProductItem[],
    locale: AppLocale,
    hasActiveFilters: boolean,
    onClearFilters: () => void,
}

export const PRODUCTS_GRID_CLASS =
    "grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 min-[480px]:gap-3.5 md:grid-cols-3 md:gap-4 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"

export default function ProductsGrid(
    {
        products,
        locale,
        hasActiveFilters,
        onClearFilters,
    }: ProductsGridProps
) {
    const tGrid = useTranslations("products.grid")
    const tToolbar = useTranslations("products.toolbar")

    const { visibleCount, hasMore, loading, sentinelRef } = useInfiniteScroll({
        total: products.length,
        pageSize: PRODUCTS_PAGE_SIZE,
    })

    if (products.length === 0) {
        return (
            <section aria-labelledby="products-page-title"
                     className="glass flex flex-col items-center justify-center gap-y-3
                                bg-primary-10/50 px-5 py-16 text-center text-primary"
            >
                <span className="grid size-14 place-items-center rounded-full border
                                 border-primary/15 bg-primary-20/60 text-accent"
                >
                    <PackageSearch aria-hidden="true" className="size-7" />
                </span>

                <h2 className="mt-1 text-xl font-extrabold text-primary">
                    {tGrid("emptyTitle")}
                </h2>

                <p className="max-w-md text-s leading-relaxed text-primary-70">
                    {tGrid("emptyDescription")}
                </p>

                {hasActiveFilters && (
                    <BaseButton
                        title={tToolbar("clearAll")}
                        onClick={onClearFilters}
                        icon={<RotateCcw aria-hidden="true" className="size-4" />}
                        iconPosition="start"
                        className="mt-2 inline-flex items-center gap-x-2 bg-accent px-5 py-2.5
                                   text-xs font-extrabold text-b transition-colors
                                   hover:bg-accent-tints-40 md:text-s"
                    />
                )}
            </section>
        )
    }

    const visibleItems = products.slice(0, visibleCount)
    const skeletonCount = Math.min(4, Math.max(2, products.length - visibleCount))

    return (
        <section aria-labelledby="products-page-title"
                 className="glass bg-primary-10/50 p-3.5 text-primary min-[420px]:p-4 md:p-5 lg:p-6"
        >
            <ul className={PRODUCTS_GRID_CLASS}>
                {visibleItems.map((product, index) => (
                    <li key={product.id} className="min-w-0">
                        <ProductBox
                            product={product}
                            priority={index < 4}
                        />
                    </li>
                ))}

                {loading && Array.from({ length: skeletonCount }, (_, index) => (
                    <li key={`skeleton-${index}`} className="min-w-0">
                        <ProductBoxSkeleton />
                    </li>
                ))}
            </ul>

            {loading && (
                <p role="status" className="sr-only">
                    {tGrid("loadingAria")}
                </p>
            )}

            {hasMore && (
                <div ref={sentinelRef} aria-hidden="true" className="h-2 w-full" />
            )}

            {!hasMore && products.length > PRODUCTS_PAGE_SIZE && (
                <p className="mt-6 border-t border-primary/10 pt-4 text-center text-xs
                              font-semibold text-primary-70"
                >
                    {tGrid("endOfList", {
                        total: formatLocalizedNumber(products.length, locale),
                    })}
                </p>
            )}
        </section>
    )
}
