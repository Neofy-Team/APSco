"use client"

import { useState } from "react"
import { Check, ShoppingBag } from "lucide-react"
import { useTranslations } from "next-intl"
import BaseButton from "@/components/Ui/BaseButton"
import { useProductDetail } from "../ProductProvider"

export default function ProductMobileBar() {
    const { detail, pricing, cartCount, addToCart } = useProductDetail()
    const { product } = detail
    const t = useTranslations("product.purchase")
    const [justAdded, setJustAdded] = useState(false)

    const hasDiscount = product.inStock && Boolean(pricing.discountPercent && pricing.totalOriginalPriceFormatted)

    const formatMoney = (formatted: string) => (
        product.currencyPosition === "prefix"
            ? `${product.currencyUnit}${formatted}`
            : `${formatted} ${product.currencyUnit}`
    )

    const handleAdd = () => {
        if (!product.inStock) return
        addToCart()
        setJustAdded(true)
        window.setTimeout(() => setJustAdded(false), 1800)
    }

    return (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-primary/25 bg-primary-10/95
                        px-3.5 py-2.5 backdrop-blur-3xl md:px-6 md:py-3 lg:hidden"
        >
            <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-x-3">
                <BaseButton
                    type="button"
                    disabled={!product.inStock}
                    onClick={handleAdd}
                    title={
                        !product.inStock
                            ? t("outOfStockCta")
                            : cartCount > 0 || justAdded
                                ? t("addedToCart", { count: cartCount })
                                : t("addToCart")
                    }
                    iconPosition="start"
                    icon={
                        justAdded || cartCount > 0 ? (
                            <Check aria-hidden="true" className="size-4 shrink-0" />
                        ) : (
                            <ShoppingBag aria-hidden="true" className="size-4 shrink-0" />
                        )
                    }
                    className={`flex h-11 flex-1 items-center justify-center gap-x-2 px-3.5 text-xs
                                font-extrabold transition-all duration-200 min-[420px]:flex-none
                                min-[420px]:min-w-44 md:h-11.5 md:min-w-56 md:px-6 md:text-s
                                ${product.inStock
                                    ? "bg-accent text-b shadow-[0_12px_28px_-10px_color-mix(in_srgb,var(--accent)_65%,transparent)] hover:bg-accent-tints-40"
                                    : "border border-primary/25 bg-primary-20/50 text-primary-70 opacity-70"
                                }`}
                />

                <div className="min-w-0 shrink-0 text-end">
                    {hasDiscount && pricing.totalOriginalPriceFormatted ? (
                        <div className="flex items-center justify-end gap-x-1.5">
                            <s className="truncate text-xs font-medium text-primary-60 tabular-nums">
                                {formatMoney(pricing.totalOriginalPriceFormatted)}
                            </s>
                            {pricing.discountPercent && (
                                <span dir="ltr"
                                      className="rounded-xs bg-accent px-1.5 py-0.5 text-[11px]
                                                 leading-none font-extrabold text-b tabular-nums"
                                >
                                    -{pricing.discountPercent}%
                                </span>
                            )}
                        </div>
                    ) : (
                        <span className="block text-xs font-medium text-primary-70">
                            {t("mobilePriceLabel")}
                        </span>
                    )}

                    <p className="mt-0.5 flex items-baseline justify-end gap-x-1 text-m leading-tight
                                  font-extrabold text-primary tabular-nums min-[420px]:text-l"
                    >
                        {product.currencyPosition === "prefix" ? (
                            <span dir="ltr">{product.currencyUnit}{pricing.totalPriceFormatted}</span>
                        ) : (
                            <>
                                <span>{pricing.totalPriceFormatted}</span>
                                <span className="text-xs font-bold text-primary-70">
                                    {product.currencyUnit}
                                </span>
                            </>
                        )}
                    </p>
                </div>
            </div>
        </div>
    )
}
