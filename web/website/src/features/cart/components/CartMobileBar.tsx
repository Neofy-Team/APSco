"use client"

import { ArrowRight, CreditCard, Send } from "lucide-react"
import { useTranslations } from "next-intl"
import BaseButton from "@/components/Ui/BaseButton"
import { useCartCheckout } from "../CartCheckoutContext"

export default function CartMobileBar() {
    const t = useTranslations("cart.summary")
    const {
        step,
        region,
        items,
        totals,
        handlePrimaryAction,
    } = useCartCheckout()

    if (items.length === 0) return null

    const hasNextStep = step === "cart" || (step === "information" && region === "iran")

    const ctaLabel = hasNextStep
        ? t("ctaNextStep")
        : step === "information"
            ? t("ctaSubmitIntl")
            : t("ctaPayIran")

    const ctaIcon = hasNextStep
        ? <ArrowRight aria-hidden="true" className="size-4 shrink-0 rtl:rotate-180" />
        : step === "information"
            ? <Send aria-hidden="true" className="size-3.5 shrink-0 rtl:-scale-x-100" />
            : <CreditCard aria-hidden="true" className="size-4 shrink-0" />

    return (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-primary/25 bg-primary-10/95
                        px-3.5 py-2.5 backdrop-blur-3xl md:px-6 md:py-3 lg:hidden"
        >
            <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-x-3">
                <BaseButton
                    type="button"
                    onClick={handlePrimaryAction}
                    title={ctaLabel}
                    icon={ctaIcon}
                    className="flex min-h-11 flex-1 items-center justify-center gap-x-1.5 bg-accent
                               px-3 py-2 text-xs font-extrabold text-b
                               shadow-[0_12px_28px_-10px_color-mix(in_srgb,var(--accent)_65%,transparent)]
                               transition-all duration-200 hover:bg-accent-tints-40
                               min-[480px]:flex-none min-[480px]:min-w-52 md:min-w-64 md:px-6 md:text-s"
                />

                <div className="min-w-0 shrink-0 text-end">
                    <span className="block truncate text-[11px] font-medium text-primary-70 md:text-xs">
                        {region === "iran" ? t("payableAmount") : t("estimatedAmountIntl")}
                    </span>

                    <p className="mt-0.5 flex items-baseline justify-end gap-x-1 text-m leading-tight
                                  font-extrabold text-primary tabular-nums min-[420px]:text-l"
                    >
                        {totals.currencyPosition === "prefix" ? (
                            <span dir="ltr">
                                {totals.currencyUnit}{totals.payableTotalFormatted}
                            </span>
                        ) : (
                            <>
                                <span>{totals.payableTotalFormatted}</span>
                                <span className="text-xs font-bold text-primary-70">
                                    {totals.currencyUnit}
                                </span>
                            </>
                        )}
                    </p>
                </div>
            </div>
        </div>
    )
}
