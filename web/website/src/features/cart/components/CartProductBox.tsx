"use client"

import Image from "next/image"
import { Minus, Plus, Trash2 } from "lucide-react"
import { useTranslations } from "next-intl"
import { PRODUCT_COLOR_SWATCH_CLASSES } from "@/components/Shared/General/ProductBox"
import BaseButton from "@/components/Ui/BaseButton"
import { Link } from "@/i18n/navigation"
import { useCartCheckout } from "../CartCheckoutContext"
import { formatCartNumber, formatMoneyDisplay, type ResolvedCartItem } from "../model"

export default function CartProductBox({ item }: { item: ResolvedCartItem }) {
    const t = useTranslations("cart.items")
    const { locale, setItemQuantity, deleteItem } = useCartCheckout()
    const { product } = item

    const productHref = `/product/${product.id}/`
    const hasDiscount = Boolean(product.discountPercent && item.lineOriginalTotalFormatted)

    const formatMoney = (formatted: string) =>
        formatMoneyDisplay(formatted, product.currencyUnit, product.currencyPosition)

    const handleDecrease = () => {
        if (item.quantity <= 1) {
            deleteItem(item.lineId)
            return
        }
        setItemQuantity(item.lineId, item.quantity - 1, item.maxQuantity)
    }

    const handleIncrease = () => {
        if (item.quantity >= item.maxQuantity) return
        setItemQuantity(item.lineId, item.quantity + 1, item.maxQuantity)
    }

    return (
        <article className="flex min-w-0 flex-col gap-y-3.5 rounded-sm border border-primary/15
                            bg-primary-20/50 p-3 transition-colors duration-200
                            hover:border-primary/25 min-[420px]:p-4 md:p-4.5"
        >
            <div className="flex min-w-0 flex-col gap-3.5 min-[520px]:flex-row min-[520px]:items-start">
                <Link
                    href={productHref}
                    className="group/thumb relative isolate flex aspect-[4/3] w-full shrink-0
                               items-center justify-center overflow-hidden rounded-sm border
                               border-primary/10 bg-primary-10/60 p-3 min-[520px]:aspect-square
                               min-[520px]:size-24 md:size-28"
                >
                    {hasDiscount && product.discountPercent && (
                        <span dir="ltr"
                              className="absolute top-1.5 start-1.5 z-10 rounded-xs bg-accent px-1.5
                                         py-0.5 text-[11px] leading-none font-extrabold text-b
                                         tabular-nums"
                        >
                            -{product.discountPercent}%
                        </span>
                    )}

                    <span aria-hidden="true"
                          className="pointer-events-none absolute inset-x-2 bottom-1 -z-10 h-1/2
                                     opacity-40 transition-opacity duration-300
                                     bg-[radial-gradient(ellipse_at_50%_72%,var(--accent)_0%,var(--accent-shades-20)_42%,transparent_75%)]
                                     group-hover/thumb:opacity-75"
                    />

                    <div className="relative h-28 w-full transition-transform duration-300
                                    group-hover/thumb:scale-105 min-[520px]:h-full"
                    >
                        <Image
                            src={product.image}
                            alt={product.imageAlt}
                            fill
                            sizes="(min-width: 768px) 112px, (min-width: 520px) 96px, 85vw"
                            className="object-contain"
                        />
                    </div>
                </Link>

                <div className="flex min-w-0 flex-1 flex-col gap-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="truncate text-xs font-bold text-accent">
                            {product.brandTitle}
                        </span>

                        <span dir="ltr"
                              className="rounded-xs border border-primary/15 bg-primary-10/60 px-2
                                         py-0.5 text-[11px] font-semibold text-primary-70 tabular-nums"
                        >
                            {item.sku}
                        </span>
                    </div>

                    <h3 className="text-s leading-snug font-bold text-primary [overflow-wrap:anywhere]
                                   min-[420px]:text-m"
                    >
                        <Link
                            href={productHref}
                            className="rounded-xs transition-colors duration-200 hover:text-accent
                                       focus-visible:ring-2 focus-visible:ring-accent/25
                                       focus-visible:outline-none"
                        >
                            {product.title}
                        </Link>
                    </h3>

                    <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs text-primary-80">
                        <span className="inline-flex items-center gap-x-1.5 rounded-sm border
                                         border-primary/15 bg-primary-10/60 px-2.5 py-1 font-semibold"
                        >
                            <span aria-hidden="true"
                                  className={`size-2.5 shrink-0 rounded-full border
                                              ${PRODUCT_COLOR_SWATCH_CLASSES[item.colorId]}`}
                            />
                            <span>{t("color")}:</span>
                            <span className="text-primary">{item.colorLabel}</span>
                        </span>

                        <span className="inline-flex items-center gap-x-1.5 rounded-sm border
                                         border-primary/15 bg-primary-10/60 px-2.5 py-1 font-semibold"
                        >
                            <span>{t("size")}:</span>
                            <span className="text-primary">{t(`sizes.${item.sizeId}`)}</span>
                        </span>
                    </div>
                </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t
                            border-primary/10 pt-3"
            >
                <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex items-center rounded-sm border border-primary/25 bg-primary-10/60">
                        <BaseButton
                            type="button"
                            ariaLabel={
                                item.quantity <= 1
                                    ? t("removeAria", { title: product.title })
                                    : t("decreaseAria", { title: product.title })
                            }
                            onClick={handleDecrease}
                            icon={
                                item.quantity <= 1 ? (
                                    <Trash2 aria-hidden="true" className="size-4 text-danger" />
                                ) : (
                                    <Minus aria-hidden="true" className="size-4" />
                                )
                            }
                            className="grid size-9.5 place-items-center text-primary transition-colors
                                       duration-150 hover:bg-primary-20/70 hover:text-accent"
                        />

                        <span dir="ltr"
                              aria-live="polite"
                              className="min-w-9 text-center text-s font-extrabold text-primary
                                         tabular-nums md:text-m"
                        >
                            {formatCartNumber(item.quantity, locale)}
                        </span>

                        <BaseButton
                            type="button"
                            disabled={item.quantity >= item.maxQuantity}
                            ariaLabel={t("increaseAria", { title: product.title })}
                            onClick={handleIncrease}
                            icon={<Plus aria-hidden="true" className="size-4" />}
                            className="grid size-9.5 place-items-center text-primary transition-colors
                                       duration-150 hover:bg-primary-20/70 hover:text-accent
                                       disabled:opacity-40"
                        />
                    </div>

                    <span className="text-xs text-primary-70">
                        {t("maxStock", { count: formatCartNumber(item.maxQuantity, locale) })}
                    </span>
                </div>

                <div className="ms-auto flex flex-col items-end gap-y-0.5 text-end">
                    {hasDiscount && item.lineOriginalTotalFormatted && (
                        <div className="flex flex-wrap items-center justify-end gap-x-2">
                            <s className="text-xs font-medium text-primary-60 tabular-nums">
                                <bdi>{formatMoney(item.lineOriginalTotalFormatted)}</bdi>
                            </s>
                            <span className="text-xs font-semibold text-success tabular-nums">
                                {t("youSave", {
                                    amount: formatMoney(formatCartNumber(item.lineSavings, locale)),
                                })}
                            </span>
                        </div>
                    )}

                    {item.quantity > 1 && (
                        <span className="text-xs text-primary-70 tabular-nums">
                            {t("unitPrice")}: <bdi>{formatMoney(item.unitPriceFormatted)}</bdi>
                        </span>
                    )}

                    <p className="flex items-baseline gap-x-1 text-l leading-tight font-extrabold
                                  text-primary tabular-nums md:text-xl"
                    >
                        {product.currencyPosition === "prefix" ? (
                            <span dir="ltr">{product.currencyUnit}{item.lineTotalFormatted}</span>
                        ) : (
                            <>
                                <span>{item.lineTotalFormatted}</span>
                                <span className="text-xs font-bold text-primary-70">
                                    {product.currencyUnit}
                                </span>
                            </>
                        )}
                    </p>
                </div>
            </div>
        </article>
    )
}
