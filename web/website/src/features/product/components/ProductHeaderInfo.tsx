"use client"

import { useState } from "react"
import { Check, Copy, MessageSquareText, PackageCheck, PackageX, Star } from "lucide-react"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { useProductDetail } from "../ProductProvider"

type ProductHeaderInfoProps = {
    reviewCount: number,
}

export default function ProductHeaderInfo({ reviewCount }: ProductHeaderInfoProps) {
    const { detail, activeSku } = useProductDetail()
    const { product } = detail
    const t = useTranslations("product.header")
    const [copied, setCopied] = useState(false)

    const isLowStock = product.inStock && product.stockCount > 0 && product.stockCount <= 3

    const handleCopySku = async () => {
        try {
            await navigator.clipboard.writeText(activeSku)
            setCopied(true)
            window.setTimeout(() => setCopied(false), 1800)
        } catch {
            return
        }
    }

    return (
        <div className="flex flex-col gap-y-3 border-b border-primary/10 pb-4 md:pb-5">
            <div className="flex flex-wrap items-center gap-1.5 min-[420px]:gap-2">
                <Link
                    href={`/products/?category=${product.categoryId}`}
                    className="rounded-sm border border-accent/25 bg-accent/10 px-2.5 py-1 text-xs
                               font-bold text-accent transition-colors duration-200
                               hover:border-accent hover:bg-accent hover:text-b"
                >
                    {product.categoryTitle}
                </Link>

                <span className="rounded-sm border border-primary/15 bg-primary-10/60 px-2.5 py-1
                                 text-xs font-semibold text-primary-90"
                >
                    {product.brandTitle}
                </span>

                <button type="button"
                        onClick={handleCopySku}
                        aria-label={t("copySku")}
                        className="inline-flex max-w-full cursor-pointer items-center gap-x-1.5
                                   rounded-sm border border-primary/15 bg-primary-10/60 px-2.5 py-1
                                   text-xs font-semibold text-primary-70 transition-colors duration-200
                                   hover:border-accent hover:text-accent focus-visible:ring-2
                                   focus-visible:ring-accent/25 focus-visible:outline-none"
                >
                    <span className="shrink-0">{t("skuLabel")}:</span>
                    <span dir="ltr" className="truncate font-bold text-primary-90 tabular-nums">
                        {activeSku}
                    </span>
                    {copied ? (
                        <Check aria-hidden="true" className="size-3.5 shrink-0 text-success" />
                    ) : (
                        <Copy aria-hidden="true" className="size-3.5 shrink-0" />
                    )}
                    {copied && (
                        <span className="shrink-0 text-success">{t("skuCopied")}</span>
                    )}
                </button>
            </div>

            <h1 className="text-xl leading-snug font-extrabold tracking-tight text-primary
                           wrap-break-word min-[420px]:text-2xl md:leading-tight md:text-3xl"
            >
                {product.title}
            </h1>

            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 text-xs md:text-s">
                <a href="#product-comments"
                   className="inline-flex items-center gap-x-1.5 rounded-sm text-primary-90
                              transition-colors duration-200 hover:text-accent"
                >
                    <Star aria-hidden="true" className="size-4 shrink-0 fill-accent text-accent" />
                    <span dir="ltr" className="font-extrabold text-primary tabular-nums">
                        {product.rating.toFixed(1)}
                    </span>
                    <span aria-hidden="true" className="text-primary-60">·</span>
                    <span className="inline-flex items-center gap-x-1 text-primary-80 underline underline-offset-4">
                        <MessageSquareText aria-hidden="true" className="size-3.5 shrink-0 text-accent" />
                        {t("reviewsLink", { count: reviewCount })}
                    </span>
                </a>

                <span aria-hidden="true"
                      className="hidden h-3.5 w-px bg-primary/25 min-[540px]:inline-block"
                />

                {product.inStock ? (
                    <span className={`inline-flex items-center gap-x-1.5 font-semibold
                                      ${isLowStock ? "text-accent" : "text-success"}`}
                    >
                        <PackageCheck aria-hidden="true" className="size-4 shrink-0" />
                        <span>
                            {isLowStock
                                ? t("lowStock", { count: product.stockCount })
                                : t("inStock")}
                        </span>
                    </span>
                ) : (
                    <span className="inline-flex items-center gap-x-1.5 font-semibold text-danger">
                        <PackageX aria-hidden="true" className="size-4 shrink-0" />
                        <span>{t("outOfStock")}</span>
                    </span>
                )}
            </div>

            <p className="text-s leading-relaxed text-primary-80 md:text-m">
                {t("shortDescriptionTemplate", {
                    subcategory: product.subcategoryTitle,
                    brand: product.brandTitle,
                    type: product.typeTitle,
                })}
            </p>
        </div>
    )
}
