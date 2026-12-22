"use client"

import type { FormEvent } from "react"
import {
    ArrowLeft,
    ArrowRight,
    Check,
    CreditCard,
    Package,
    Send,
    ShieldCheck,
    TicketPercent,
    X,
} from "lucide-react"
import { useTranslations } from "next-intl"
import BaseButton from "@/components/Ui/BaseButton"
import BaseInput from "@/components/Ui/BaseInput"
import { Link } from "@/i18n/navigation"
import { useCartCheckout } from "../CartCheckoutContext"
import { AVAILABLE_COUPONS, formatCartNumber, formatMoneyDisplay } from "../model"

export default function CartResultBox() {
    const t = useTranslations("cart.summary")
    const {
        locale,
        step,
        region,
        items,
        totals,
        couponInput,
        setCouponInput,
        appliedCoupon,
        couponFeedback,
        applyCoupon,
        removeCoupon,
        handlePrimaryAction,
    } = useCartCheckout()

    const isEmpty = items.length === 0
    const countLabel = formatCartNumber(totals.itemCount, locale)

    const formatMoney = (formatted: string) =>
        formatMoneyDisplay(formatted, totals.currencyUnit, totals.currencyPosition)

    const hasNextStep = step === "cart" || (step === "information" && region === "iran")

    const ctaLabel = hasNextStep
        ? t("ctaNextStep")
        : step === "information"
            ? t("ctaSubmitIntl")
            : t("ctaPayIran")

    const ctaIcon = hasNextStep
        ? <ArrowRight aria-hidden="true" className="size-4.5 shrink-0 rtl:rotate-180" />
        : step === "information"
            ? <Send aria-hidden="true" className="size-4 shrink-0 rtl:-scale-x-100" />
            : <CreditCard aria-hidden="true" className="size-4.5 shrink-0" />

    const backLink = step === "payment"
        ? { href: "/cart/information/", label: t("backToInfo") }
        : step === "information"
            ? { href: "/cart/", label: t("backToCart") }
            : null

    const handleCouponSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        applyCoupon()
    }

    return (
        <aside aria-label={t("heading")}
               className="glass flex min-w-0 flex-col gap-y-4 bg-primary-10/70 p-4
                          md:p-5 lg:sticky lg:top-28"
        >
            <div className="flex items-center justify-between gap-2 border-b border-primary/15 pb-3.5">
                <h2 className="text-l font-extrabold text-primary">
                    {t("heading")}
                </h2>

                <span className="rounded-sm border border-accent/25 bg-accent/10 px-2.5 py-0.5
                                 text-xs font-bold text-accent tabular-nums"
                >
                    {countLabel}
                </span>
            </div>

            <dl className="flex flex-col gap-y-3 text-s">
                {totals.productDiscountTotal > 0 ? (
                    <>
                        <div className="flex items-center justify-between gap-2">
                            <dt className="text-primary-80">
                                {t("rawTotal", { count: countLabel })}
                            </dt>
                            <dd className="font-semibold text-primary-80 tabular-nums">
                                <bdi>{formatMoney(totals.rawSubtotalFormatted)}</bdi>
                            </dd>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                            <dt className="text-success">
                                {t("productDiscount")}
                            </dt>
                            <dd className="font-bold text-success tabular-nums">
                                <bdi>-{formatMoney(totals.productDiscountFormatted)}</bdi>
                            </dd>
                        </div>
                    </>
                ) : (
                    <div className="flex items-center justify-between gap-2">
                        <dt className="text-primary-80">
                            {t("itemsTotal", { count: countLabel })}
                        </dt>
                        <dd className="font-semibold text-primary-90 tabular-nums">
                            <bdi>{formatMoney(totals.itemsSubtotalFormatted)}</bdi>
                        </dd>
                    </div>
                )}

                {appliedCoupon && totals.couponDiscountTotal > 0 && (
                    <div className="flex items-center justify-between gap-2 rounded-sm border
                                    border-accent/25 bg-accent/10 px-2.5 py-2"
                    >
                        <dt className="flex min-w-0 items-center gap-x-1.5 text-xs font-bold text-accent">
                            <TicketPercent aria-hidden="true" className="size-4 shrink-0" />
                            <span className="truncate">
                                {t("couponDiscount", {
                                    code: appliedCoupon.code,
                                    percent: formatCartNumber(appliedCoupon.percent, locale),
                                })}
                            </span>
                        </dt>

                        <dd className="flex shrink-0 items-center gap-x-1.5 font-bold text-accent tabular-nums">
                            <bdi className="text-xs">-{formatMoney(totals.couponDiscountFormatted)}</bdi>
                            <BaseButton
                                type="button"
                                ariaLabel={t("removeCouponAria")}
                                onClick={removeCoupon}
                                icon={<X aria-hidden="true" className="size-3.5" />}
                                className="grid size-6 place-items-center text-primary-80
                                           transition-colors hover:bg-primary-20/70 hover:text-danger"
                            />
                        </dd>
                    </div>
                )}

                <div className="flex items-center justify-between gap-2">
                    <dt className="text-primary-80">
                        {t("shippingLabel")}
                    </dt>
                    <dd className="text-end text-xs font-semibold text-primary-90">
                        {region === "iran" ? t("shippingIranPending") : t("shippingIntlPending")}
                    </dd>
                </div>
            </dl>

            <form onSubmit={handleCouponSubmit}
                  noValidate
                  className="flex flex-col gap-y-2 border-t border-primary/10 pt-3.5"
            >
                <div className="flex flex-col gap-2 min-[380px]:flex-row min-[380px]:items-start">
                    <BaseInput
                        name="coupon"
                        dir="ltr"
                        maxLength={24}
                        disabled={isEmpty}
                        aria-label={t("couponLabel")}
                        placeholder={t("couponPlaceholder")}
                        value={couponInput}
                        isFilled={Boolean(appliedCoupon)}
                        hasError={couponFeedback?.type === "invalid" || couponFeedback?.type === "empty"}
                        onChange={event => setCouponInput(event.target.value)}
                        icon={<TicketPercent aria-hidden="true" className="size-4.5" />}
                        wrapperClassName="h-11"
                        containerClassName="min-w-0 flex-1"
                        inputClassName="text-s! font-semibold uppercase"
                    />

                    <BaseButton
                        type="submit"
                        disabled={isEmpty}
                        title={t("applyCoupon")}
                        className="h-11 shrink-0 border border-primary/25 bg-primary-20/70 px-4
                                   text-xs font-extrabold text-primary transition-colors duration-200
                                   hover:border-accent hover:bg-accent/10 hover:text-accent
                                   disabled:opacity-50"
                    />
                </div>

                {couponFeedback && (
                    <p role={couponFeedback.type === "applied" ? "status" : "alert"}
                       className={`flex items-center gap-x-1.5 text-xs font-semibold
                                   ${couponFeedback.type === "applied" ? "text-success" : "text-danger"}`}
                    >
                        {couponFeedback.type === "applied" && (
                            <Check aria-hidden="true" className="size-3.5 shrink-0" />
                        )}
                        <span>
                            {couponFeedback.type === "applied"
                                ? t("couponApplied", {
                                    code: couponFeedback.code,
                                    percent: formatCartNumber(couponFeedback.percent, locale),
                                })
                                : couponFeedback.type === "empty"
                                    ? t("couponEmpty")
                                    : t("couponInvalid")
                            }
                        </span>
                    </p>
                )}

                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    <span className="text-xs text-primary-70">
                        {t("sampleCouponsLabel")}
                    </span>

                    {AVAILABLE_COUPONS.map(coupon => {
                        const isSelected = appliedCoupon?.code === coupon.code

                        return (
                            <BaseButton
                                key={coupon.code}
                                type="button"
                                disabled={isEmpty}
                                onClick={() => applyCoupon(coupon.code)}
                                title={`${coupon.code} (${coupon.percent}%)`}
                                className={`px-2 py-0.5 text-xs font-bold tabular-nums transition-colors
                                            ${isSelected
                                                ? "bg-accent text-b"
                                                : "border border-primary/25 bg-primary-20/50 text-accent hover:border-accent"
                                            }`}
                            />
                        )
                    })}
                </div>
            </form>

            <div className="flex flex-col gap-y-3 border-t border-dashed border-primary/25 pt-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-s font-bold text-primary-90">
                        {region === "iran" ? t("payableAmount") : t("estimatedAmountIntl")}
                    </span>

                    <p className="flex items-baseline gap-x-1.5 text-xl leading-tight font-extrabold
                                  text-primary tabular-nums md:text-2xl"
                    >
                        {totals.currencyPosition === "prefix" ? (
                            <span dir="ltr">
                                {totals.currencyUnit}{totals.payableTotalFormatted}
                            </span>
                        ) : (
                            <>
                                <span>{totals.payableTotalFormatted}</span>
                                <span className="text-xs font-bold text-primary-70 md:text-s">
                                    {totals.currencyUnit}
                                </span>
                            </>
                        )}
                    </p>
                </div>

                {region === "international" && (
                    <p className="rounded-sm border border-accent/25 bg-accent/10 px-3 py-2
                                  text-xs leading-relaxed text-primary-90"
                    >
                        {t("intlPriceNotice")}
                    </p>
                )}

                <BaseButton
                    type="button"
                    disabled={isEmpty}
                    onClick={handlePrimaryAction}
                    title={ctaLabel}
                    icon={ctaIcon}
                    className="flex h-12 w-full items-center justify-center gap-x-2 bg-accent
                               px-5 text-s font-extrabold text-b
                               shadow-[0_12px_28px_-10px_color-mix(in_srgb,var(--accent)_65%,transparent)]
                               transition-all duration-200 hover:bg-accent-tints-40
                               active:scale-[0.99] disabled:opacity-50 disabled:shadow-none"
                />

                {backLink && (
                    <Link
                        href={backLink.href}
                        className="inline-flex min-h-10 w-full items-center justify-center gap-x-1.5
                                   rounded-sm border border-primary/25 bg-primary-20/50 px-4 py-2
                                   text-xs font-bold text-primary-90 transition-colors duration-200
                                   hover:border-accent hover:text-accent"
                    >
                        <ArrowLeft aria-hidden="true" className="size-3.5 shrink-0 rtl:rotate-180" />
                        <span>{backLink.label}</span>
                    </Link>
                )}
            </div>

            <div className="flex flex-col gap-y-2 border-t border-primary/10 pt-3.5 text-xs text-primary-80">
                <div className="flex items-center gap-x-2">
                    <ShieldCheck aria-hidden="true" className="size-4 shrink-0 text-accent" />
                    <span>{t("trustSecure")}</span>
                </div>
                <div className="flex items-center gap-x-2">
                    <Package aria-hidden="true" className="size-4 shrink-0 text-accent" />
                    <span>{t("trustSupport")}</span>
                </div>
            </div>
        </aside>
    )
}
