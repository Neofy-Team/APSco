import { getMessages } from "next-intl/server"
import type { AppMessages } from "@/i18n/messages"
import type { AppLocale } from "@/i18n/routing"
import { menuCategoryDefinitions } from "@/lib/menuCategories"
import type { MenuCategory, MenuCategorySlug } from "@/lib/menuCategories"
import {
    convertBaseUsdToLocaleAmount,
    formatLocalizedNumber,
    getLocalePriceConfig,
    normalizeQueryPriceForLocale,
    type CurrencyPosition,
} from "./price-range"

export const PRODUCTS_PAGE_SIZE = 12
export const PRODUCTS_PER_SUBCATEGORY = 18
export const DEFAULT_PRODUCT_SORT: ProductSort = "newest"

export type ProductBrandId = keyof AppMessages["products"]["catalog"]["brands"]
export type ProductTypeId = keyof AppMessages["products"]["catalog"]["types"]
export type ProductColorId = keyof AppMessages["products"]["catalog"]["colors"]
export type ProductEditionId = keyof AppMessages["products"]["catalog"]["editions"]

export type ProductSort =
    | "newest"
    | "popular"
    | "price_asc"
    | "price_desc"
    | "discount"

export const PRODUCT_BRAND_IDS: readonly ProductBrandId[] = [
    "apsco-core",
    "apsco-pro",
    "apsco-ind",
    "nexa-tech",
    "velox-eng",
]

export const PRODUCT_TYPE_IDS: readonly ProductTypeId[] = [
    "professional",
    "industrial",
    "compact",
    "modular",
]

export const PRODUCT_COLOR_IDS: readonly ProductColorId[] = [
    "black",
    "white",
    "silver",
    "graphite",
    "blue",
]

export const PRODUCT_EDITION_IDS: readonly ProductEditionId[] = [
    "s1",
    "pro",
    "ultra",
    "lite",
    "studio",
    "max",
]

export const PRODUCT_SORTS: readonly ProductSort[] = [
    "newest",
    "popular",
    "price_asc",
    "price_desc",
    "discount",
]

export type ProductFilterOption<T extends string = string> = {
    id: T,
    label: string,
}

export type ProductsCatalogMeta = {
    brands: ProductFilterOption<ProductBrandId>[],
    types: ProductFilterOption<ProductTypeId>[],
    colors: ProductFilterOption<ProductColorId>[],
    editions: Record<ProductEditionId, string>,
    currencyUnit: string,
}

export type ProductItem = {
    id: string,
    code: string,
    title: string,
    subtitle: string,
    categoryId: MenuCategorySlug,
    categoryTitle: string,
    subcategoryId: string,
    subcategoryTitle: string,
    brandId: ProductBrandId,
    brandTitle: string,
    typeId: ProductTypeId,
    typeTitle: string,
    colors: ProductColorId[],
    primaryColor: ProductColorId,
    image: string,
    imageAlt: string,
    price: number,
    originalPrice: number | null,
    priceFormatted: string,
    originalPriceFormatted: string | null,
    currencyUnit: string,
    currencyPosition: CurrencyPosition,
    discountPercent: number | null,
    inStock: boolean,
    stockCount: number,
    isNew: boolean,
    rating: number,
    popularityScore: number,
    createdOrder: number,
}

export type ProductFilters = {
    category?: MenuCategorySlug,
    subcategory?: string,
    search?: string,
    brands: ProductBrandId[],
    types: ProductTypeId[],
    colors: ProductColorId[],
    minPrice?: number,
    maxPrice?: number,
    inStockOnly: boolean,
    onSaleOnly: boolean,
    sort: ProductSort,
}

const VALID_CATEGORY_SLUGS = new Set<string>(menuCategoryDefinitions.map(item => item.id))

const BASE_USD_TIERS = [
    140, 210, 280, 360, 450, 540,
    650, 760, 890, 1040, 1180, 1340,
    1490, 1650, 1790, 1920,
]

const DISCOUNT_STEPS = [0, 15, 0, 20, 0, 10, 0, 25, 0, 0, 18, 0]

export async function getLocalizedProductsCatalogMeta(): Promise<ProductsCatalogMeta> {
    const messages = (await getMessages()) as AppMessages
    const catalog = messages.products.catalog

    return {
        brands: PRODUCT_BRAND_IDS.map(id => ({
            id,
            label: catalog.brands[id],
        })),
        types: PRODUCT_TYPE_IDS.map(id => ({
            id,
            label: catalog.types[id],
        })),
        colors: PRODUCT_COLOR_IDS.map(id => ({
            id,
            label: catalog.colors[id],
        })),
        editions: catalog.editions,
        currencyUnit: messages.products.card.currencyUnit,
    }
}

export function buildSingleStoreProduct(
    categories: MenuCategory[],
    meta: ProductsCatalogMeta,
    locale: AppLocale,
    categoryIndex: number,
    subIndex: number,
    variantIndex: number
): ProductItem | null {
    const category = categories[categoryIndex]
    const subcategory = category?.items[subIndex]
    if (!category || !subcategory || variantIndex < 0 || variantIndex >= PRODUCTS_PER_SUBCATEGORY) {
        return null
    }

    const priceConfig = getLocalePriceConfig(locale)
    const brandMap = Object.fromEntries(meta.brands.map(item => [item.id, item.label])) as Record<ProductBrandId, string>
    const typeMap = Object.fromEntries(meta.types.map(item => [item.id, item.label])) as Record<ProductTypeId, string>

    const subcategoriesPerCategory = category.items.length
    const sequence = (categoryIndex * subcategoriesPerCategory + subIndex) * PRODUCTS_PER_SUBCATEGORY + variantIndex + 1
    const seed = categoryIndex * 97 + subIndex * 31 + variantIndex * 13
    const editionId = PRODUCT_EDITION_IDS[variantIndex % PRODUCT_EDITION_IDS.length]
    const seriesGeneration = Math.floor(variantIndex / PRODUCT_EDITION_IDS.length) + 1
    const brandId = PRODUCT_BRAND_IDS[(seed + variantIndex) % PRODUCT_BRAND_IDS.length]
    const typeId = PRODUCT_TYPE_IDS[(categoryIndex + subIndex + variantIndex) % PRODUCT_TYPE_IDS.length]
    const primaryColor = PRODUCT_COLOR_IDS[(seed + subIndex) % PRODUCT_COLOR_IDS.length]
    const secondaryColor = PRODUCT_COLOR_IDS[(seed + subIndex + 2) % PRODUCT_COLOR_IDS.length]
    const tertiaryColor = PRODUCT_COLOR_IDS[(seed + subIndex + 4) % PRODUCT_COLOR_IDS.length]

    const colorSet: ProductColorId[] = [primaryColor]
    if (variantIndex % 2 === 0 && secondaryColor !== primaryColor) {
        colorSet.push(secondaryColor)
    }
    if (variantIndex % 3 === 0 && !colorSet.includes(tertiaryColor)) {
        colorSet.push(tertiaryColor)
    }

    const baseUsd = BASE_USD_TIERS[(seed + variantIndex * 3) % BASE_USD_TIERS.length]
    const regularPrice = convertBaseUsdToLocaleAmount(baseUsd, locale)
    const rawDiscount = DISCOUNT_STEPS[(seed + variantIndex) % DISCOUNT_STEPS.length]
    const inStock = (variantIndex + subIndex) % 7 !== 5
    const discountPercent = inStock && rawDiscount > 0 ? rawDiscount : null

    const finalPrice = discountPercent
        ? locale === "fa"
            ? Math.round((regularPrice * (100 - discountPercent)) / 100 / 50_000) * 50_000
            : Math.round((regularPrice * (100 - discountPercent)) / 100 / 5) * 5
        : regularPrice

    const originalPrice = discountPercent ? regularPrice : null
    const stockCount = inStock ? ((seed % 11) + 1) : 0
    const isNew = inStock && variantIndex < 3 && (subIndex + variantIndex) % 2 === 0
    const ratingRaw = 42 + ((seed + variantIndex) % 9)
    const rating = Number((ratingRaw / 10).toFixed(1))

    const modelNumber = `${categoryIndex + 1}${String(subIndex + 1).padStart(2, "0")}-${seriesGeneration}0`
    const code = `APS-${modelNumber}`
    const editionTitle = meta.editions[editionId]
    const title = `${subcategory.title} — ${editionTitle} (${code})`

    return {
        id: `${subcategory.id}-v${variantIndex + 1}`,
        code,
        title,
        subtitle: subcategory.subtitle,
        categoryId: category.id,
        categoryTitle: category.title,
        subcategoryId: subcategory.id,
        subcategoryTitle: subcategory.title,
        brandId,
        brandTitle: brandMap[brandId],
        typeId,
        typeTitle: typeMap[typeId],
        colors: colorSet,
        primaryColor,
        image: subcategory.image,
        imageAlt: subcategory.imageAlt,
        price: finalPrice,
        originalPrice,
        priceFormatted: formatLocalizedNumber(finalPrice, locale),
        originalPriceFormatted: originalPrice ? formatLocalizedNumber(originalPrice, locale) : null,
        currencyUnit: meta.currencyUnit,
        currencyPosition: priceConfig.currencyPosition,
        discountPercent,
        inStock,
        stockCount,
        isNew,
        rating,
        popularityScore: (rating * 20) + (inStock ? 30 : 0) + ((PRODUCTS_PER_SUBCATEGORY - variantIndex) * 2),
        createdOrder: 2000 - sequence + ((PRODUCTS_PER_SUBCATEGORY - variantIndex) * 40),
    }
}

export function buildStoreProducts(
    categories: MenuCategory[],
    meta: ProductsCatalogMeta,
    locale: AppLocale,
    selectedIds?: ReadonlySet<string>
): ProductItem[] {
    const products: ProductItem[] = []

    categories.forEach((category, categoryIndex) => {
        category.items.forEach((subcategory, subIndex) => {
            for (let variantIndex = 0; variantIndex < PRODUCTS_PER_SUBCATEGORY; variantIndex++) {
                if (selectedIds && !selectedIds.has(`${subcategory.id}-v${variantIndex + 1}`)) continue
                const item = buildSingleStoreProduct(
                    categories,
                    meta,
                    locale,
                    categoryIndex,
                    subIndex,
                    variantIndex
                )
                if (item) products.push(item)
            }
        })
    })

    return products
}

function parseListParam<T extends string>(
    raw: string | null,
    allowed: readonly T[]
): T[] {
    if (!raw) return []
    const allowedSet = new Set<string>(allowed)

    return Array.from(
        new Set(
            raw
                .split(",")
                .map(item => item.trim())
                .filter((item): item is T => allowedSet.has(item))
        )
    )
}

function parsePositiveInteger(raw: string | null): number | undefined {
    if (!raw || !/^\d+$/.test(raw)) return undefined
    const parsed = Number(raw)
    return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : undefined
}

export function createDefaultProductFilters(): ProductFilters {
    return {
        brands: [],
        types: [],
        colors: [],
        inStockOnly: false,
        onSaleOnly: false,
        sort: DEFAULT_PRODUCT_SORT,
    }
}

export function parseProductFiltersFromSearchParams(
    searchParams: Pick<URLSearchParams, "get">,
    categories: MenuCategory[],
    locale: AppLocale
): ProductFilters {
    const rawCategory = searchParams.get("category")?.trim() || undefined
    const rawSubcategory = searchParams.get("subcategory")?.trim() || undefined

    let resolvedCategory = rawCategory && VALID_CATEGORY_SLUGS.has(rawCategory)
        ? (rawCategory as MenuCategorySlug)
        : undefined
    let resolvedSubcategory: string | undefined

    if (rawSubcategory) {
        const ownerCategory = categories.find(category =>
            category.items.some(item => item.id === rawSubcategory)
        )

        if (ownerCategory) {
            resolvedCategory = ownerCategory.id
            resolvedSubcategory = rawSubcategory
        }
    }

    const rawSort = searchParams.get("sort")?.trim() as ProductSort | undefined
    const sort = rawSort && PRODUCT_SORTS.includes(rawSort) ? rawSort : DEFAULT_PRODUCT_SORT
    const search = searchParams.get("search")?.trim().slice(0, 120) || undefined

    const minPrice = normalizeQueryPriceForLocale(parsePositiveInteger(searchParams.get("min_price")), locale)
    const maxPrice = normalizeQueryPriceForLocale(parsePositiveInteger(searchParams.get("max_price")), locale)

    return {
        category: resolvedCategory,
        subcategory: resolvedSubcategory,
        search,
        brands: parseListParam(searchParams.get("brands"), PRODUCT_BRAND_IDS),
        types: parseListParam(searchParams.get("types"), PRODUCT_TYPE_IDS),
        colors: parseListParam(searchParams.get("colors"), PRODUCT_COLOR_IDS),
        minPrice,
        maxPrice: maxPrice !== undefined && minPrice !== undefined && maxPrice <= minPrice
            ? undefined
            : maxPrice,
        inStockOnly: searchParams.get("in_stock") === "1",
        onSaleOnly: searchParams.get("on_sale") === "1",
        sort,
    }
}

export function serializeProductFilters(filters: ProductFilters): string {
    const params = new URLSearchParams()

    if (filters.category) params.set("category", filters.category)
    if (filters.subcategory) params.set("subcategory", filters.subcategory)
    if (filters.search) params.set("search", filters.search)
    if (filters.brands.length > 0) params.set("brands", filters.brands.join(","))
    if (filters.types.length > 0) params.set("types", filters.types.join(","))
    if (filters.colors.length > 0) params.set("colors", filters.colors.join(","))
    if (filters.minPrice !== undefined) params.set("min_price", String(filters.minPrice))
    if (filters.maxPrice !== undefined) params.set("max_price", String(filters.maxPrice))
    if (filters.inStockOnly) params.set("in_stock", "1")
    if (filters.onSaleOnly) params.set("on_sale", "1")
    if (filters.sort !== DEFAULT_PRODUCT_SORT) params.set("sort", filters.sort)

    return params.toString()
}

export function countActiveSidebarFilters(filters: ProductFilters): number {
    let count = 0
    if (filters.search) count += 1
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) count += 1
    count += filters.brands.length
    count += filters.types.length
    count += filters.colors.length
    if (filters.inStockOnly) count += 1
    if (filters.onSaleOnly) count += 1
    return count
}

export function hasAnyRemovableFilters(filters: ProductFilters): boolean {
    return (
        countActiveSidebarFilters(filters) > 0 ||
        filters.sort !== DEFAULT_PRODUCT_SORT
    )
}

export function filterAndSortProducts(
    allProducts: ProductItem[],
    filters: ProductFilters
): ProductItem[] {
    const normalizedSearch = filters.search?.trim().toLowerCase() || ""
    const brandSet = filters.brands.length > 0 ? new Set(filters.brands) : null
    const typeSet = filters.types.length > 0 ? new Set(filters.types) : null
    const colorSet = filters.colors.length > 0 ? new Set(filters.colors) : null

    const filtered = allProducts.filter(product => {
        if (filters.category && product.categoryId !== filters.category) return false
        if (filters.subcategory && product.subcategoryId !== filters.subcategory) return false
        if (filters.inStockOnly && !product.inStock) return false
        if (filters.onSaleOnly && !product.discountPercent) return false
        if (filters.minPrice !== undefined && product.price < filters.minPrice) return false
        if (filters.maxPrice !== undefined && product.price > filters.maxPrice) return false
        if (brandSet && !brandSet.has(product.brandId)) return false
        if (typeSet && !typeSet.has(product.typeId)) return false
        if (colorSet && !product.colors.some(color => colorSet.has(color))) return false

        if (normalizedSearch) {
            const matchesQuery = [
                product.title,
                product.subtitle,
                product.code,
                product.brandTitle,
                product.subcategoryTitle,
                product.categoryTitle,
            ].some(field => field.toLowerCase().includes(normalizedSearch))

            if (!matchesQuery) return false
        }

        return true
    })

    const sorted = [...filtered]
    sorted.sort((first, second) => {
        if (first.inStock !== second.inStock) {
            return first.inStock ? -1 : 1
        }

        switch (filters.sort) {
            case "price_asc":
                return first.price - second.price
            case "price_desc":
                return second.price - first.price
            case "discount":
                return (second.discountPercent ?? 0) - (first.discountPercent ?? 0) || first.price - second.price
            case "popular":
                return second.popularityScore - first.popularityScore
            case "newest":
            default:
                return second.createdOrder - first.createdOrder
        }
    })

    return sorted
}
