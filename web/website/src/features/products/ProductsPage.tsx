"use client"

import { Suspense, useCallback, useEffect, useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import { useTranslations } from "next-intl"
import type { AppLocale } from "@/i18n/routing"
import type { MenuCategory, MenuCategorySlug } from "@/lib/menuCategories"
import ProductFiltersSidebar from "./components/ProductFiltersSidebar"
import ProductsGrid from "./components/ProductsGrid"
import ProductsHeader from "./components/ProductsHeader"
import ProductsToolbar from "./components/ProductsToolbar"
import {
    DEFAULT_PRODUCT_SORT,
    PRODUCT_BRAND_IDS,
    PRODUCT_COLOR_IDS,
    PRODUCT_TYPE_IDS,
    buildStoreProducts,
    countActiveSidebarFilters,
    createDefaultProductFilters,
    filterAndSortProducts,
    hasAnyRemovableFilters,
    parseProductFiltersFromSearchParams,
    serializeProductFilters,
    type ProductBrandId,
    type ProductColorId,
    type ProductFilters,
    type ProductItem,
    type ProductTypeId,
    type ProductsCatalogMeta,
} from "./products"

type ProductsPageProps = {
    categories: MenuCategory[],
    catalogMeta: ProductsCatalogMeta,
    locale: AppLocale,
}

type ProductsCatalogShellProps = ProductsPageProps & {
    allProducts: ProductItem[],
    filters: ProductFilters,
    onApplyFilters: (next: ProductFilters) => void,
}

function computeFacetCounts(allProducts: ProductItem[], filters: ProductFilters) {
    const brands = Object.fromEntries(PRODUCT_BRAND_IDS.map(id => [id, 0])) as Record<ProductBrandId, number>
    const types = Object.fromEntries(PRODUCT_TYPE_IDS.map(id => [id, 0])) as Record<ProductTypeId, number>
    const colors = Object.fromEntries(PRODUCT_COLOR_IDS.map(id => [id, 0])) as Record<ProductColorId, number>

    const normalizedSearch = filters.search?.trim().toLowerCase() || ""

    allProducts.forEach(product => {
        if (filters.category && product.categoryId !== filters.category) return
        if (filters.subcategory && product.subcategoryId !== filters.subcategory) return
        if (filters.inStockOnly && !product.inStock) return
        if (filters.onSaleOnly && !product.discountPercent) return
        if (filters.minPrice !== undefined && product.price < filters.minPrice) return
        if (filters.maxPrice !== undefined && product.price > filters.maxPrice) return

        if (normalizedSearch) {
            const matchesQuery = [
                product.title,
                product.subtitle,
                product.code,
                product.brandTitle,
                product.subcategoryTitle,
                product.categoryTitle,
            ].some(field => field.toLowerCase().includes(normalizedSearch))

            if (!matchesQuery) return
        }

        const matchesBrand = filters.brands.length === 0 || filters.brands.includes(product.brandId)
        const matchesType = filters.types.length === 0 || filters.types.includes(product.typeId)
        const matchesColor = filters.colors.length === 0 || product.colors.some(c => filters.colors.includes(c))

        if (matchesType && matchesColor) {
            brands[product.brandId] = (brands[product.brandId] ?? 0) + 1
        }
        if (matchesBrand && matchesColor) {
            types[product.typeId] = (types[product.typeId] ?? 0) + 1
        }
        if (matchesBrand && matchesType) {
            product.colors.forEach(colorId => {
                colors[colorId] = (colors[colorId] ?? 0) + 1
            })
        }
    })

    return { brands, types, colors }
}

function ProductsCatalogShell(
    {
        categories,
        catalogMeta,
        locale,
        allProducts,
        filters,
        onApplyFilters,
    }: ProductsCatalogShellProps
) {
    const tCommon = useTranslations("common")
    const tProductsMeta = useTranslations("products.meta")
    const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

    const activeCategory = useMemo(
        () => (filters.category ? categories.find(item => item.id === filters.category) : undefined),
        [categories, filters.category]
    )

    const activeSubcategory = useMemo(
        () => (activeCategory && filters.subcategory
            ? activeCategory.items.find(item => item.id === filters.subcategory)
            : undefined),
        [activeCategory, filters.subcategory]
    )

    const matchingProducts = useMemo(
        () => filterAndSortProducts(allProducts, filters),
        [allProducts, filters]
    )

    const facetCounts = useMemo(
        () => computeFacetCounts(allProducts, filters),
        [allProducts, filters]
    )

    const filterSignature = serializeProductFilters(filters)

    useEffect(() => {
        const dynamicHeading = activeSubcategory?.title ?? activeCategory?.title ?? tProductsMeta("title")
        document.title = `${dynamicHeading} | ${tCommon("siteName")}`
    }, [activeCategory?.title, activeSubcategory?.title, tCommon, tProductsMeta])

    const handleSelectCategory = (categoryId?: MenuCategorySlug) => {
        onApplyFilters({
            ...filters,
            category: categoryId,
            subcategory: undefined,
        })
    }

    const handleClearSidebarFilters = () => {
        onApplyFilters({
            category: filters.category,
            subcategory: filters.subcategory,
            brands: [],
            types: [],
            colors: [],
            inStockOnly: false,
            onSaleOnly: false,
            sort: DEFAULT_PRODUCT_SORT,
        })
    }

    const activeFilterCount = countActiveSidebarFilters(filters)

    return (
        <main data-category={activeCategory?.id}
              className="flex flex-col gap-y-3 md:gap-y-4"
        >
            <ProductsHeader
                categories={categories}
                activeCategory={activeCategory}
                activeSubcategory={activeSubcategory}
                searchQuery={filters.search}
                totalCount={matchingProducts.length}
                locale={locale}
                onSelectCategory={handleSelectCategory}
            />

            <div className="grid min-w-0 grid-cols-1 items-start gap-3 md:gap-4
                            lg:grid-cols-[17.5rem_minmax(0,1fr)]
                            xl:grid-cols-[19rem_minmax(0,1fr)]"
            >
                <ProductFiltersSidebar
                    filters={filters}
                    categories={categories}
                    catalogMeta={catalogMeta}
                    facetCounts={facetCounts}
                    activeCount={activeFilterCount}
                    locale={locale}
                    onChange={onApplyFilters}
                    onClear={handleClearSidebarFilters}
                    mobileOpen={mobileFiltersOpen}
                    onCloseMobile={() => setMobileFiltersOpen(false)}
                    totalCount={matchingProducts.length}
                />

                <div className="flex min-w-0 flex-col gap-y-3 md:gap-y-4">
                    <ProductsToolbar
                        filters={filters}
                        catalogMeta={catalogMeta}
                        totalCount={matchingProducts.length}
                        activeFilterCount={activeFilterCount}
                        locale={locale}
                        onChange={onApplyFilters}
                        onClear={handleClearSidebarFilters}
                        onOpenMobileFilters={() => setMobileFiltersOpen(true)}
                    />

                    <ProductsGrid
                        key={filterSignature}
                        products={matchingProducts}
                        locale={locale}
                        hasActiveFilters={hasAnyRemovableFilters(filters)}
                        onClearFilters={handleClearSidebarFilters}
                    />
                </div>
            </div>
        </main>
    )
}

function ProductsSearchParamsController(
    {
        categories,
        catalogMeta,
        locale,
        allProducts,
    }: ProductsPageProps & { allProducts: ProductItem[] }
) {
    const searchParams = useSearchParams()
    const urlSignature = searchParams.toString()

    const urlFilters = useMemo(
        () => parseProductFiltersFromSearchParams(searchParams, categories, locale),
        [categories, locale, searchParams]
    )

    const [prevUrlSignature, setPrevUrlSignature] = useState(urlSignature)
    const [filters, setFilters] = useState<ProductFilters>(() => urlFilters)

    if (prevUrlSignature !== urlSignature) {
        setPrevUrlSignature(urlSignature)
        if (urlSignature !== serializeProductFilters(filters)) {
            setFilters(urlFilters)
        }
    }

    const applyFilters = useCallback((nextFilters: ProductFilters) => {
        const serialized = serializeProductFilters(nextFilters)
        setFilters(nextFilters)

        if (typeof window !== "undefined") {
            const basePath = window.location.pathname
            const nextUrl = serialized ? `${basePath}?${serialized}` : basePath
            window.history.replaceState(window.history.state, "", nextUrl)
        }
    }, [])

    useEffect(() => {
        const handlePopState = () => {
            const params = new URLSearchParams(window.location.search)
            setFilters(parseProductFiltersFromSearchParams(params, categories, locale))
        }

        window.addEventListener("popstate", handlePopState)
        return () => window.removeEventListener("popstate", handlePopState)
    }, [categories, locale])

    return (
        <ProductsCatalogShell
            categories={categories}
            catalogMeta={catalogMeta}
            locale={locale}
            allProducts={allProducts}
            filters={filters}
            onApplyFilters={applyFilters}
        />
    )
}

const NOOP_APPLY = () => void 0

export default function ProductsPage({ categories, catalogMeta, locale }: ProductsPageProps) {
    const allProducts = useMemo(
        () => buildStoreProducts(categories, catalogMeta, locale),
        [categories, catalogMeta, locale]
    )

    const defaultFilters = useMemo(() => createDefaultProductFilters(), [])

    return (
        <Suspense
            fallback={
                <ProductsCatalogShell
                    categories={categories}
                    catalogMeta={catalogMeta}
                    locale={locale}
                    allProducts={allProducts}
                    filters={defaultFilters}
                    onApplyFilters={NOOP_APPLY}
                />
            }
        >
            <ProductsSearchParamsController
                categories={categories}
                catalogMeta={catalogMeta}
                locale={locale}
                allProducts={allProducts}
            />
        </Suspense>
    )
}
