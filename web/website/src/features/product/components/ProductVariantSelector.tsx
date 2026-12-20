"use client"

import { Check } from "lucide-react"
import { useTranslations } from "next-intl"
import { PRODUCT_COLOR_SWATCH_CLASSES } from "@/components/Shared/General/ProductBox"
import { useProductDetail } from "../ProductProvider"

export default function ProductVariantSelector() {
    const {
        detail,
        selectedColor,
        setSelectedColor,
        selectedSizeId,
        setSelectedSizeId,
    } = useProductDetail()

    const { product, colorLabels, sizeOptions } = detail
    const t = useTranslations("product.variants")

    const formatExtraPrice = (extraFormatted: string | null) => {
        if (!extraFormatted) return t("included")
        return product.currencyPosition === "prefix"
            ? `+${product.currencyUnit}${extraFormatted}`
            : `+${extraFormatted} ${product.currencyUnit}`
    }

    return (
        <div className="flex flex-col gap-y-4 md:gap-y-5">
            {product.colors.length > 0 && (
                <div className="flex flex-col gap-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs min-[420px]:text-s">
                        <span className="font-bold text-primary">
                            {t("colorLabel")}:
                        </span>
                        <span className="font-semibold text-accent">
                            {colorLabels[selectedColor]}
                        </span>
                    </div>

                    <div role="radiogroup"
                         aria-label={t("colorLabel")}
                         className="flex flex-wrap items-center gap-2"
                    >
                        {product.colors.map(colorId => {
                            const isSelected = colorId === selectedColor
                            const label = colorLabels[colorId]

                            return (
                                <button key={colorId}
                                        type="button"
                                        role="radio"
                                        aria-checked={isSelected}
                                        onClick={() => setSelectedColor(colorId)}
                                        className={`inline-flex min-h-10 cursor-pointer items-center gap-x-2
                                                    rounded-sm border px-3 py-1.5 text-xs font-bold
                                                    transition-all duration-200 focus-visible:ring-2
                                                    focus-visible:ring-accent/25 focus-visible:outline-none
                                                    md:text-s
                                                    ${isSelected
                                                        ? "border-accent bg-accent/10 text-primary ring-1 ring-accent/25"
                                                        : "border-primary/25 bg-primary-10/60 text-primary-80 hover:border-primary/40 hover:text-primary"
                                                    }`}
                                >
                                    <span aria-hidden="true"
                                          className={`relative grid size-4.5 shrink-0 place-items-center
                                                      rounded-full border
                                                      ${PRODUCT_COLOR_SWATCH_CLASSES[colorId]}`}
                                    >
                                        {isSelected && (
                                            <Check
                                                className={`size-3 stroke-[3]
                                                            ${colorId === "white" || colorId === "silver" || colorId === "blue"
                                                                ? "text-b"
                                                                : "text-w"
                                                            }`}
                                            />
                                        )}
                                    </span>
                                    <span>{label}</span>
                                </button>
                            )
                        })}
                    </div>
                </div>
            )}

            <div className="flex flex-col gap-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs min-[420px]:text-s">
                    <span className="font-bold text-primary">
                        {t("sizeLabel")}:
                    </span>
                    <span className="font-semibold text-accent">
                        {t(`sizes.${selectedSizeId}.name`)}
                    </span>
                </div>

                <div role="radiogroup"
                     aria-label={t("sizeLabel")}
                     className="grid grid-cols-1 gap-2.5 md:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3"
                >
                    {sizeOptions.map(option => {
                        const isSelected = option.id === selectedSizeId
                        const name = t(`sizes.${option.id}.name`)
                        const detailText = t(`sizes.${option.id}.detail`)
                        const dimensions = t(`sizes.${option.id}.dimensions`)

                        return (
                            <button key={option.id}
                                    type="button"
                                    role="radio"
                                    aria-checked={isSelected}
                                    onClick={() => setSelectedSizeId(option.id)}
                                    className={`flex min-w-0 cursor-pointer flex-col justify-between gap-y-2
                                                rounded-sm border p-3 text-start transition-all duration-200
                                                focus-visible:ring-2 focus-visible:ring-accent/25
                                                focus-visible:outline-none
                                                ${isSelected
                                                    ? "border-accent bg-accent/10 ring-1 ring-accent/25"
                                                    : "border-primary/25 bg-primary-10/60 hover:border-primary/40 hover:bg-primary-20/50"
                                                }`}
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className={`text-s font-extrabold wrap-break-word
                                                      ${isSelected ? "text-primary" : "text-primary-90"}`}
                                    >
                                        {name}
                                    </span>
                                    <span dir="ltr"
                                          className={`shrink-0 rounded-xs px-2 py-0.5 text-xs font-bold tabular-nums
                                                      ${isSelected
                                                          ? "bg-accent text-b"
                                                          : "bg-primary-20/70 text-primary-80"
                                                      }`}
                                    >
                                        {formatExtraPrice(option.extraPriceFormatted)}
                                    </span>
                                </div>

                                <div className="flex flex-col gap-y-0.5">
                                    <span className="text-xs leading-relaxed text-primary-80 wrap-break-word">
                                        {detailText}
                                    </span>
                                    <span className="text-xs font-medium text-primary-70">
                                        {dimensions}
                                    </span>
                                </div>
                            </button>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}
