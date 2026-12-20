import type { Article, ArticleTopicId } from "@/features/articles/articles"
import { formatLocalizedNumber } from "@/features/products/price-range"
import {
    PRODUCTS_PER_SUBCATEGORY,
    buildSingleStoreProduct,
    type ProductColorId,
    type ProductItem,
    type ProductsCatalogMeta,
} from "@/features/products/products"
import type { AppLocale } from "@/i18n/routing"
import { menuCategoryDefinitions } from "@/lib/menuCategories"
import type { MenuCategory, MenuCategorySlug } from "@/lib/menuCategories"

export type ProductGalleryAngle = "front" | "detail" | "assembly" | "collection"

export type ProductGalleryVariant =
    | "hero"
    | "framed-photo"
    | "macro-upper"
    | "macro-lower"
    | "blueprint"

export type ProductGallerySlide = {
    id: string,
    src: string,
    alt: string,
    angle: ProductGalleryAngle,
    variant: ProductGalleryVariant,
}

export type ProductSizeId = "standard" | "extended" | "pro-kit"

export type ProductSizeOption = {
    id: ProductSizeId,
    skuSuffix: string,
    priceMultiplier: number,
    weightKg: number,
    extraPrice: number,
    extraPriceFormatted: string | null,
}

export type ProductCommentReply = {
    authorName: string,
    role: string,
    repliedAt: string,
    body: string,
}

export type ProductComment = {
    id: string,
    authorName: string,
    createdAt: string,
    rating: number,
    title: string,
    body: string,
    status: "approved" | "pending",
    verifiedBuyer: boolean,
    helpfulCount: number,
    adminReply?: ProductCommentReply,
}

export type ProductArticlePreview = Pick<Article, "slug" | "topic" | "title" | "summary" | "image" | "alt"> & {
    readingMinutes: number,
}

export type ProductDetailData = {
    product: ProductItem,
    baseWeightKg: number,
    gallery: ProductGallerySlide[],
    sizeOptions: ProductSizeOption[],
    colorLabels: Record<ProductColorId, string>,
    relatedProducts: ProductItem[],
    relatedArticles: ProductArticlePreview[],
}

export const PRODUCT_COLOR_SKU_CODES: Record<ProductColorId, string> = {
    black: "BLK",
    white: "WHT",
    silver: "SLV",
    graphite: "GRP",
    blue: "BLU",
}

const SUBCATEGORY_COUNT = 12

const CATEGORY_ARTICLE_TOPICS: Record<MenuCategorySlug, ArticleTopicId[]> = {
    "espresso-machines": ["product-design", "home"],
    "industrial-devices": ["engineering", "workspace"],
    "speakers": ["home", "product-design"],
    "learning-kits": ["learning", "engineering"],
    "medical-equipment": ["engineering", "product-design"],
    "electronic-boards": ["engineering", "learning"],
}

function buildProductGallerySlides(product: ProductItem): ProductGallerySlide[] {
    const detailSlide: ProductGallerySlide = product.categoryId === "espresso-machines"
        ? {
            id: `${product.id}-detail`,
            src: "/images/home-espresso-detail.webp",
            alt: `${product.title} — ${product.brandTitle}`,
            angle: "detail",
            variant: "framed-photo",
        }
        : (product.categoryId === "learning-kits" || product.categoryId === "electronic-boards")
            ? {
                id: `${product.id}-detail`,
                src: "/images/Learning kit.png",
                alt: `${product.title} — ${product.brandTitle}`,
                angle: "detail",
                variant: "hero",
            }
            : {
                id: `${product.id}-detail`,
                src: product.image,
                alt: `${product.title} — ${product.brandTitle}`,
                angle: "detail",
                variant: "macro-upper",
            }

    return [
        {
            id: `${product.id}-front`,
            src: product.image,
            alt: product.imageAlt,
            angle: "front",
            variant: "hero",
        },
        detailSlide,
        {
            id: `${product.id}-assembly`,
            src: product.image,
            alt: `${product.subcategoryTitle} — ${product.code}`,
            angle: "assembly",
            variant: "macro-lower",
        },
        {
            id: `${product.id}-collection`,
            src: product.image,
            alt: `${product.categoryTitle} — ${product.title}`,
            angle: "collection",
            variant: "blueprint",
        },
    ]
}

export function getAllStaticProductIds(): string[] {
    const ids: string[] = []

    for (const category of menuCategoryDefinitions) {
        for (let sub = 1; sub <= SUBCATEGORY_COUNT; sub++) {
            for (let variant = 1; variant <= PRODUCTS_PER_SUBCATEGORY; variant++) {
                ids.push(`${category.id}-${sub}-v${variant}`)
            }
        }
    }

    return ids
}

export function roundPriceForLocale(amount: number, locale: AppLocale): number {
    if (locale === "fa") {
        return Math.round(amount / 50_000) * 50_000
    }

    return Math.round(amount / 5) * 5
}

export function parseProductId(id: string): {
    categoryIndex: number,
    subIndex: number,
    variantIndex: number,
} | null {
    const match = /^(.+)-(\d+)-v(\d+)$/.exec(id.trim())
    if (!match) return null

    const categorySlug = match[1]
    const subNumber = Number(match[2])
    const variantNumber = Number(match[3])

    const categoryIndex = menuCategoryDefinitions.findIndex(item => item.id === categorySlug)
    if (categoryIndex < 0) return null
    if (!Number.isInteger(subNumber) || subNumber < 1 || subNumber > SUBCATEGORY_COUNT) return null
    if (!Number.isInteger(variantNumber) || variantNumber < 1 || variantNumber > PRODUCTS_PER_SUBCATEGORY) return null

    return {
        categoryIndex,
        subIndex: subNumber - 1,
        variantIndex: variantNumber - 1,
    }
}

export function resolveProductDetail(
    id: string,
    categories: MenuCategory[],
    catalogMeta: ProductsCatalogMeta,
    articles: Article[],
    locale: AppLocale
): ProductDetailData | null {
    const parsed = parseProductId(id)
    if (!parsed) return null

    const product = buildSingleStoreProduct(
        categories,
        catalogMeta,
        locale,
        parsed.categoryIndex,
        parsed.subIndex,
        parsed.variantIndex
    )
    if (!product) return null

    const seed = parsed.categoryIndex * 97 + parsed.subIndex * 31 + parsed.variantIndex * 13
    const baseWeightKg = Number((1.4 + ((seed % 28) * 0.25)).toFixed(2))
    const gallery = buildProductGallerySlides(product)

    const sizeSpecs: { id: ProductSizeId, skuSuffix: string, priceMultiplier: number, weightMultiplier: number }[] = [
        { id: "standard", skuSuffix: "STD", priceMultiplier: 1, weightMultiplier: 1 },
        { id: "extended", skuSuffix: "EXT", priceMultiplier: 1.18, weightMultiplier: 1.28 },
        { id: "pro-kit", skuSuffix: "PRO", priceMultiplier: 1.36, weightMultiplier: 1.55 },
    ]

    const sizeOptions: ProductSizeOption[] = sizeSpecs.map(spec => {
        const adjusted = spec.priceMultiplier === 1
            ? product.price
            : roundPriceForLocale(product.price * spec.priceMultiplier, locale)
        const diff = Math.max(0, adjusted - product.price)

        return {
            id: spec.id,
            skuSuffix: spec.skuSuffix,
            priceMultiplier: spec.priceMultiplier,
            weightKg: Number((baseWeightKg * spec.weightMultiplier).toFixed(2)),
            extraPrice: diff,
            extraPriceFormatted: diff > 0 ? formatLocalizedNumber(diff, locale) : null,
        }
    })

    const colorLabels = Object.fromEntries(
        catalogMeta.colors.map(item => [item.id, item.label])
    ) as Record<ProductColorId, string>

    const relatedProducts: ProductItem[] = []
    for (let offset = 1; offset <= 10; offset++) {
        const nextVariant = (parsed.variantIndex + offset) % PRODUCTS_PER_SUBCATEGORY
        const nextSub = offset > 4
            ? (parsed.subIndex + (offset - 4)) % SUBCATEGORY_COUNT
            : parsed.subIndex

        const candidate = buildSingleStoreProduct(
            categories,
            catalogMeta,
            locale,
            parsed.categoryIndex,
            nextSub,
            nextVariant
        )

        if (candidate && candidate.id !== product.id && !relatedProducts.some(item => item.id === candidate.id)) {
            relatedProducts.push(candidate)
        }
    }

    const preferredTopics = new Set(CATEGORY_ARTICLE_TOPICS[product.categoryId])
    const prioritizedArticles = [
        ...articles.filter(article => preferredTopics.has(article.topicId)),
        ...articles.filter(article => !preferredTopics.has(article.topicId)),
    ].slice(0, 8)

    const relatedArticles: ProductArticlePreview[] = prioritizedArticles.map(article => {
        const words = [article.summary, ...article.body.map(section => section.text)]
            .join(" ")
            .trim()
            .split(/\s+/)

        return {
            slug: article.slug,
            topic: article.topic,
            title: article.title,
            summary: article.summary,
            image: article.image,
            alt: article.alt,
            readingMinutes: Math.max(1, Math.ceil(words.length / 200)),
        }
    })

    return {
        product,
        baseWeightKg,
        gallery,
        sizeOptions,
        colorLabels,
        relatedProducts,
        relatedArticles,
    }
}
