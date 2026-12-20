"use client"

import { useState } from "react"
import {
    Check,
    Factory,
    Heart,
    Minus,
    Package,
    Plus,
    Share2,
    ShieldCheck,
    ShoppingBag,
} from "lucide-react"
import { useTranslations } from "next-intl"
import BaseButton from "@/components/Ui/BaseButton"
import { useProductDetail } from "../ProductProvider"

export default function ProductPurchasePanel() {
    const {
        detail,
        pricing,
        quantity,
        setQuantity,
        cartCount,
        addToCart,
        isWishlisted,
        toggleWishlist,
    } = useProductDetail()

    const { product } = detail
    const t = useTranslations("product.purchase")
    const [shareStatus, setShareStatus] = useState<"idle" | "copied" | "error">("idle")
    const [justAdded, setJustAdded] = useState(false)

    const hasDiscount = product.inStock && Boolean(pricing.discountPercent && pricing.unitOriginalPriceFormatted)

    const formatMoney = (formatted: string) => (
        product.currencyPosition === "prefix"
            ? `${product.currencyUnit}${formatted}`
            : `${formatted} ${product.currencyUnit}`
    )

    const handleAddToCart = () => {
        if (!product.inStock) return
        addToCart()
        setJustAdded(true)
        window.setTimeout(() => setJustAdded(false), 1800)
    }

    const handleShare = async () => {
        const url = window.location.href

        try {
            if (navigator.share) {
                await navigator.share({
                    title: product.title,
                    text: product.subtitle,
                    url,
                })
                return
            }

            await navigator.clipboard.writeText(url)
            setShareStatus("copied")
            window.setTimeout(() => setShareStatus("idle"), 2200)
        } catch (error) {
            if (error instanceof DOMException && error.name === "AbortError") return
            setShareStatus("error")
            window.setTimeout(() => setShareStatus("idle"), 2200)
        }
    }

    const trustItems = [
        { id: "direct", icon: <Factory aria-hidden="true" className="size-4 shrink-0 text-accent" />, label: t("trust.direct") },
        { id: "warranty", icon: <ShieldCheck aria-hidden="true" className="size-4 shrink-0 text-accent" />, label: t("trust.warranty") },
        { id: "packaging", icon: <Package aria-hidden="true" className="size-4 shrink-0 text-accent" />, label: t("trust.packaging") },
    ]

    return (
        <div className="flex flex-col gap-y-4 rounded-sm border border-primary/15
                        bg-primary-10/60 p-3.5 min-[420px]:p-4 md:p-5"
        >
            <div className="flex flex-col gap-3.5 min-[480px]:flex-row min-[480px]:items-end
                            min-[480px]:justify-between"
            >
                <div className="flex min-w-0 flex-col gap-y-1">
                    <span className="text-xs font-semibold text-primary-70">
                        {t("priceLabel")}
                    </span>

                    {hasDiscount && pricing.unitOriginalPriceFormatted && (
                        <div className="flex flex-wrap items-center gap-2">
                            <s className="text-xs font-medium text-primary-60 tabular-nums md:text-s">
                                {formatMoney(pricing.unitOriginalPriceFormatted)}
                            </s>
                            <span className="rounded-xs bg-accent px-2 py-0.5 text-xs font-extrabold text-b tabular-nums">
                                {t("discountBadge", { percent: pricing.discountPercent ?? 0 })}
                            </span>
                        </div>
                    )}

                    <p className="flex flex-wrap items-baseline gap-x-1.5 text-xl leading-tight
                                  font-extrabold text-primary tabular-nums min-[420px]:text-2xl
                                  md:text-3xl"
                    >
                        {product.currencyPosition === "prefix" ? (
                            <span dir="ltr">{product.currencyUnit}{pricing.unitPriceFormatted}</span>
                        ) : (
                            <>
                                <span>{pricing.unitPriceFormatted}</span>
                                <span className="text-xs font-bold text-primary-70 md:text-s">
                                    {product.currencyUnit}
                                </span>
                            </>
                        )}
                    </p>

                    {hasDiscount && pricing.unitSavingsFormatted && (
                        <p className="text-xs font-semibold text-success">
                            {t("youSave", { amount: formatMoney(pricing.unitSavingsFormatted) })}
                        </p>
                    )}
                </div>

                {product.inStock && (
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t
                                    border-primary/10 pt-3 min-[480px]:flex-col min-[480px]:items-end
                                    min-[480px]:border-t-0 min-[480px]:pt-0"
                    >
                        <div className="flex flex-col gap-y-0.5 min-[480px]:items-end">
                            <span className="text-xs font-semibold text-primary-70">
                                {t("quantityLabel")}
                            </span>
                            <span className="text-xs text-primary-60">
                                {t("maxStockHint", { count: product.stockCount })}
                            </span>
                        </div>

                        <div className="inline-flex items-center rounded-sm border border-primary/25 bg-primary-20/50">
                            <BaseButton
                                ariaLabel={t("decreaseQty")}
                                disabled={quantity <= 1}
                                onClick={() => setQuantity(quantity - 1)}
                                icon={<Minus aria-hidden="true" className="size-4" />}
                                className="grid size-9.5 place-items-center text-primary transition-colors
                                           duration-150 hover:text-accent disabled:opacity-40 md:size-10"
                            />
                            <span dir="ltr"
                                  aria-live="polite"
                                  className="min-w-9 text-center text-m font-extrabold text-primary tabular-nums"
                            >
                                {quantity}
                            </span>
                            <BaseButton
                                ariaLabel={t("increaseQty")}
                                disabled={quantity >= product.stockCount}
                                onClick={() => setQuantity(quantity + 1)}
                                icon={<Plus aria-hidden="true" className="size-4" />}
                                className="grid size-9.5 place-items-center text-primary transition-colors
                                           duration-150 hover:text-accent disabled:opacity-40 md:size-10"
                            />
                        </div>
                    </div>
                )}
            </div>

            <div className="flex flex-col gap-2.5 xl:flex-row xl:items-stretch">
                <BaseButton
                    type="button"
                    disabled={!product.inStock}
                    onClick={handleAddToCart}
                    title={
                        !product.inStock
                            ? t("outOfStockCta")
                            : cartCount > 0 || justAdded
                                ? t("addedToCart", { count: cartCount })
                                : t("addToCart")
                    }
                    iconPosition="start"
                    icon={
                        justAdded ? (
                            <Check aria-hidden="true" className="size-4.5 shrink-0" />
                        ) : (
                            <ShoppingBag aria-hidden="true" className="size-4.5 shrink-0" />
                        )
                    }
                    className={`hidden h-12 flex-1 items-center justify-center gap-x-2.5 px-5 text-s
                                font-extrabold transition-all duration-200 active:scale-[0.99] lg:flex
                                ${product.inStock
                                    ? "bg-accent text-b shadow-[0_12px_28px_-10px_color-mix(in_srgb,var(--accent)_65%,transparent)] hover:bg-accent-tints-40"
                                    : "border border-primary/25 bg-primary-20/50 text-primary-70 opacity-70"
                                }`}
                />

                <div className="grid grid-cols-1 gap-2 min-[400px]:grid-cols-2 xl:flex xl:shrink-0">
                    <BaseButton
                        type="button"
                        onClick={toggleWishlist}
                        ariaPressed={isWishlisted}
                        ariaLabel={isWishlisted ? t("removeFromWishlist") : t("addToWishlist")}
                        title={isWishlisted ? t("removeFromWishlist") : t("addToWishlist")}
                        iconPosition="start"
                        icon={
                            <Heart
                                aria-hidden="true"
                                className={`size-4 shrink-0 transition-transform duration-200
                                            ${isWishlisted ? "scale-110 fill-accent text-accent" : ""}`}
                            />
                        }
                        className={`flex min-h-11 items-center justify-center gap-x-2 border px-3.5
                                    py-2 text-xs font-bold transition-all duration-200 xl:h-12 xl:px-4
                                    ${isWishlisted
                                        ? "border-accent bg-accent/10 text-accent"
                                        : "border-primary/25 bg-primary-20/50 text-primary hover:border-accent hover:text-accent"
                                    }`}
                    />

                    <BaseButton
                        type="button"
                        onClick={handleShare}
                        ariaLabel={t("share")}
                        title={
                            shareStatus === "copied"
                                ? t("shareCopied")
                                : shareStatus === "error"
                                    ? t("shareFailed")
                                    : t("share")
                        }
                        iconPosition="start"
                        icon={
                            shareStatus === "copied" ? (
                                <Check aria-hidden="true" className="size-4 shrink-0 text-success" />
                            ) : (
                                <Share2 aria-hidden="true" className="size-4 shrink-0" />
                            )
                        }
                        className={`flex min-h-11 items-center justify-center gap-x-2 border px-3.5
                                    py-2 text-xs font-bold transition-all duration-200 xl:h-12 xl:px-4
                                    ${shareStatus === "copied"
                                        ? "border-success bg-primary-20/70 text-success"
                                        : shareStatus === "error"
                                            ? "border-danger/80 bg-danger/10 text-danger"
                                            : "border-primary/25 bg-primary-20/50 text-primary hover:border-accent hover:text-accent"
                                    }`}
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 gap-2 border-t border-primary/10 pt-3.5
                            md:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3"
            >
                {trustItems.map(item => (
                    <div key={item.id}
                         className="flex items-center gap-x-2 text-xs font-medium text-primary-80"
                    >
                        {item.icon}
                        <span>{item.label}</span>
                    </div>
                ))}
            </div>
        </div>
    )
}
