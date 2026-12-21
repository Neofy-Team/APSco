"use client"

import Image from "next/image"
import { ArrowRight, Heart, PackageX, Star } from "lucide-react"
import { useTranslations } from "next-intl"
import FavoriteButton from "@/features/account/components/FavoriteButton"
import type { CurrencyPosition } from "@/features/products/price-range"
import type { ProductColorId, ProductItem } from "@/features/products/products"
import { Link } from "@/i18n/navigation"

export const PRODUCT_COLOR_SWATCH_CLASSES: Record<ProductColorId, string> = {
    black: "bg-b border-primary/40",
    white: "bg-w border-primary/40",
    silver: "bg-primary-90 border-primary/40",
    graphite: "bg-primary-40 border-primary/40",
    blue: "bg-accent border-accent",
}

type ProductBoxProps = {
    product?: ProductItem,
    title?: string,
    subtitle?: string,
    categoryTitle?: string,
    brandTitle?: string,
    code?: string,
    href?: string,
    image?: string,
    imageAlt?: string,
    price?: string,
    originalPrice?: string | null,
    currencyUnit?: string,
    currencyPosition?: CurrencyPosition,
    discountPercent?: number | null,
    inStock?: boolean,
    stockCount?: number,
    isNew?: boolean,
    isFavorite?: boolean,
    rating?: number,
    colors?: ProductColorId[],
    priority?: boolean,
    className?: string,
}

const FALLBACK_IMAGE = "/images/home-category-espresso.webp"

export default function ProductBox(
    {
        product,
        title,
        subtitle,
        categoryTitle,
        brandTitle,
        code,
        href,
        image,
        imageAlt,
        price,
        originalPrice,
        currencyUnit,
        currencyPosition,
        discountPercent,
        inStock,
        stockCount,
        isNew,
        isFavorite = false,
        rating,
        colors,
        priority = false,
        className = "",
    }: ProductBoxProps
) {
    const t = useTranslations("products.card")
    const tColors = useTranslations("products.catalog.colors")

    const resolvedTitle = title ?? product?.title ?? ""
    const resolvedSubtitle = subtitle ?? product?.subtitle
    const resolvedCategory = categoryTitle ?? product?.subcategoryTitle ?? product?.categoryTitle
    const resolvedBrand = brandTitle ?? product?.brandTitle
    const resolvedCode = code ?? product?.code
    const resolvedImage = image ?? product?.image ?? FALLBACK_IMAGE
    const resolvedAlt = imageAlt ?? product?.imageAlt ?? resolvedTitle
    const resolvedPrice = price ?? product?.priceFormatted ?? ""
    const resolvedOriginalPrice = originalPrice !== undefined ? originalPrice : (product?.originalPriceFormatted ?? null)
    const resolvedCurrency = currencyUnit ?? product?.currencyUnit ?? t("currencyUnit")
    const resolvedCurrencyPos = currencyPosition ?? product?.currencyPosition ?? "prefix"
    const resolvedDiscount = discountPercent !== undefined ? discountPercent : (product?.discountPercent ?? null)
    const resolvedInStock = inStock ?? product?.inStock ?? true
    const resolvedStockCount = stockCount ?? product?.stockCount
    const resolvedIsNew = isNew ?? product?.isNew ?? false
    const resolvedRating = rating ?? product?.rating
    const resolvedColors = colors ?? product?.colors ?? []
    const resolvedHref = href ?? (
        product
            ? `/product/${product.id}/`
            : "/products/"
    )

    const hasDiscount = resolvedInStock && Boolean(resolvedDiscount && resolvedDiscount > 0)
    const isLowStock = resolvedInStock && resolvedStockCount !== undefined && resolvedStockCount > 0 && resolvedStockCount <= 3

    const containerStateClass = resolvedInStock
        ? "border-primary/15 bg-primary-20/50 hover:-translate-y-0.5 hover:border-accent/40 hover:bg-primary-20/70"
        : "border-primary/10 bg-primary-10/50 hover:border-primary/25"

    return (
        <article className={`group/product relative flex h-full min-w-0 flex-col justify-between
                             overflow-hidden rounded-sm border p-2.5 transition-all duration-300
                             min-[420px]:p-3.5 ${containerStateClass} ${className}`}
        >
            <Link
                href={resolvedHref}
                aria-label={t("viewProductAria", { title: resolvedTitle })}
                className="absolute inset-0 z-10 rounded-sm focus-visible:ring-2
                           focus-visible:ring-accent/25 focus-visible:outline-none"
            />

            {product && !isFavorite && <FavoriteButton product={product} />}

            <div className="flex min-w-0 flex-col">
                <div className="relative isolate flex aspect-[4/3] w-full items-center
                                justify-center overflow-hidden rounded-sm border
                                border-primary/10 bg-primary-10/60 p-3.5 min-[420px]:p-4"
                >
                    <div className="absolute top-2 start-2 z-20 flex flex-wrap items-center gap-1.5">
                        {!resolvedInStock && (
                            <span className="rounded-sm border border-danger/40 bg-primary-10/95
                                             px-2 py-0.5 text-xs leading-tight font-bold text-danger"
                            >
                                {t("outOfStock")}
                            </span>
                        )}

                        {hasDiscount && resolvedDiscount && (
                            <span dir="ltr"
                                  aria-label={t("discountAria", { percent: resolvedDiscount })}
                                  className="rounded-sm bg-accent px-2 py-0.5 text-xs leading-tight
                                             font-extrabold text-b tabular-nums
                                             shadow-[0_6px_16px_-6px_color-mix(in_srgb,var(--accent)_70%,transparent)]"
                            >
                                -{resolvedDiscount}%
                            </span>
                        )}

                        {resolvedInStock && resolvedIsNew && (
                            <span className="rounded-sm border border-accent/40 bg-primary-10/95
                                             px-2 py-0.5 text-xs leading-tight font-bold text-accent"
                            >
                                {t("newBadge")}
                            </span>
                        )}
                    </div>

                    {isFavorite && (
                        <span aria-label={t("favoriteAria")}
                              className="absolute top-2 end-2 z-20 grid size-7 place-items-center
                                         rounded-full border border-primary/25 bg-primary-10/95
                                         text-accent"
                        >
                            <Heart aria-hidden="true" className="size-3.5 fill-accent" />
                        </span>
                    )}

                    {resolvedColors.length > 0 && (
                        <div className="absolute bottom-2 start-2 z-20 flex items-center gap-1
                                        rounded-full border border-primary/15 bg-primary-10/85
                                        px-1.5 py-1"
                        >
                            {resolvedColors.slice(0, 4).map(colorId => (
                                <span key={colorId}
                                      title={tColors(colorId)}
                                      className={`size-2.5 rounded-full border ${PRODUCT_COLOR_SWATCH_CLASSES[colorId]}`}
                                />
                            ))}
                        </div>
                    )}

                    <span aria-hidden="true"
                          className={`pointer-events-none absolute inset-x-4 bottom-1 -z-10 h-1/2
                                      transition-opacity duration-300
                                      bg-[radial-gradient(ellipse_at_50%_72%,var(--accent)_0%,var(--accent-shades-20)_38%,transparent_75%)]
                                      ${resolvedInStock
                                          ? "opacity-45 group-hover/product:opacity-75"
                                          : "opacity-15"
                                      }`}
                    />

                    <div className={`relative h-full w-full transition-transform duration-500 ease-out
                                     ${resolvedInStock
                                         ? "group-hover/product:scale-105"
                                         : "opacity-50 saturate-50"
                                     }`}
                    >
                        <Image
                            src={resolvedImage}
                            alt={resolvedAlt}
                            fill
                            priority={priority}
                            sizes="(min-width: 96rem) 20vw, (min-width: 80rem) 24vw, (min-width: 48rem) 32vw, (min-width: 30rem) 46vw, 92vw"
                            className="object-contain"
                        />
                    </div>
                </div>

                <div className="mt-3 flex min-w-0 flex-col gap-y-1.5 px-0.5">
                    <div className="flex min-w-0 items-center justify-between gap-x-2">
                        <p className="min-w-0 truncate text-xs font-bold text-accent">
                            {resolvedBrand ?? resolvedCategory}
                        </p>

                        {resolvedRating !== undefined && (
                            <span dir="ltr"
                                  aria-label={t("ratingAria", { rating: resolvedRating })}
                                  className="inline-flex shrink-0 items-center gap-x-1 text-xs
                                             font-bold text-primary-90 tabular-nums"
                            >
                                <Star aria-hidden="true" className="size-3.5 fill-accent text-accent" />
                                {resolvedRating.toFixed(1)}
                            </span>
                        )}
                    </div>

                    <h3 className={`line-clamp-2 min-h-[2.6em] text-s leading-snug font-bold
                                    wrap-break-word transition-colors duration-200 min-[420px]:text-m
                                    ${resolvedInStock
                                        ? "text-primary group-hover/product:text-accent"
                                        : "text-primary-80"
                                    }`}
                    >
                        {resolvedTitle}
                    </h3>

                    {(resolvedSubtitle || resolvedCode) && (
                        <div className="flex min-w-0 items-center justify-between gap-x-2 text-xs text-primary-70">
                            {resolvedSubtitle && (
                                <p className="min-w-0 truncate">{resolvedSubtitle}</p>
                            )}
                            {resolvedCode && (
                                <span dir="ltr" className="shrink-0 font-semibold text-primary-60 tabular-nums">
                                    {resolvedCode}
                                </span>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <div className="mt-4 flex items-end justify-between gap-x-2.5 border-t
                            border-primary/10 px-0.5 pt-3"
            >
                {resolvedInStock ? (
                    <div className="min-w-0 flex-1">
                        {hasDiscount && resolvedOriginalPrice ? (
                            <s className="block truncate text-xs font-medium text-primary-60 tabular-nums">
                                {resolvedCurrencyPos === "prefix"
                                    ? `${resolvedCurrency}${resolvedOriginalPrice}`
                                    : `${resolvedOriginalPrice} ${resolvedCurrency}`}
                            </s>
                        ) : isLowStock && resolvedStockCount ? (
                            <p className="truncate text-xs font-semibold text-accent">
                                {t("lowStock", { count: resolvedStockCount })}
                            </p>
                        ) : (
                            <span aria-hidden="true" className="invisible block text-xs">
                                &nbsp;
                            </span>
                        )}

                        <p className="mt-0.5 flex flex-wrap items-baseline gap-x-1 text-m
                                      leading-tight font-extrabold text-primary tabular-nums
                                      min-[420px]:text-l"
                        >
                            {resolvedCurrencyPos === "prefix" ? (
                                <span dir="ltr">{resolvedCurrency}{resolvedPrice}</span>
                            ) : (
                                <>
                                    <span>{resolvedPrice}</span>
                                    <span className="text-xs font-semibold text-primary-70">
                                        {resolvedCurrency}
                                    </span>
                                </>
                            )}
                        </p>
                    </div>
                ) : (
                    <div className="flex min-w-0 flex-1 items-center gap-x-1.5 py-1 text-danger">
                        <PackageX aria-hidden="true" className="size-4 shrink-0" />
                        <span className="truncate text-s font-bold">
                            {t("outOfStock")}
                        </span>
                    </div>
                )}

                <span aria-hidden="true"
                      className={`grid size-8 shrink-0 place-items-center rounded-full border
                                  transition-all duration-300 min-[420px]:size-9
                                  ${resolvedInStock
                                      ? "border-primary/25 bg-primary-10/60 text-accent group-hover/product:border-accent group-hover/product:bg-accent group-hover/product:text-b"
                                      : "border-primary/10 bg-primary-10/50 text-primary-60"
                                  }`}
                >
                    <ArrowRight
                        className={`size-3.5 transition-transform duration-300 min-[420px]:size-4 rtl:rotate-180
                                    ${resolvedInStock
                                        ? "group-hover/product:translate-x-0.5 rtl:group-hover/product:-translate-x-0.5"
                                        : ""
                                    }`}
                    />
                </span>
            </div>
        </article>
    )
}

export function ProductBoxSkeleton() {
    return (
        <div aria-hidden="true"
             className="flex h-full min-w-0 animate-pulse flex-col justify-between
                        overflow-hidden rounded-sm border border-primary/10
                        bg-primary-20/50 p-2.5 min-[420px]:p-3.5"
        >
            <div>
                <div className="aspect-[4/3] w-full rounded-sm border border-primary/10 bg-primary-10/60" />

                <div className="mt-3 flex flex-col gap-y-2 px-0.5">
                    <div className="flex items-center justify-between">
                        <div className="h-3 w-20 rounded-sm bg-primary-30/70" />
                        <div className="h-3 w-10 rounded-sm bg-primary-30/50" />
                    </div>
                    <div className="h-4 w-11/12 rounded-sm bg-primary-30/70" />
                    <div className="h-4 w-3/4 rounded-sm bg-primary-30/60" />
                    <div className="h-3 w-1/2 rounded-sm bg-primary-30/50" />
                </div>
            </div>

            <div className="mt-4 flex items-end justify-between border-t border-primary/10 px-0.5 pt-3">
                <div className="flex flex-col gap-y-1.5">
                    <div className="h-2.5 w-14 rounded-sm bg-primary-30/50" />
                    <div className="h-5 w-24 rounded-sm bg-primary-30/70" />
                </div>
                <div className="size-8 rounded-full bg-primary-30/60 min-[420px]:size-9" />
            </div>
        </div>
    )
}
