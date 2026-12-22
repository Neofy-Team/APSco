"use client"

import { useState } from "react"
import Image from "next/image"
import {
    Check,
    CheckCircle2,
    Copy,
    CreditCard,
    MapPin,
    Package,
    RotateCcw,
    ShoppingBag,
    Truck,
    UserRound,
} from "lucide-react"
import { useTranslations } from "next-intl"
import BaseButton from "@/components/Ui/BaseButton"
import { Link, useRouter } from "@/i18n/navigation"
import { useCartCheckout, type CartOrderReceiptData } from "../CartCheckoutContext"
import { formatCartNumber, formatMoneyDisplay } from "../model"

export default function CartOrderReceipt({ receipt }: { receipt: CartOrderReceiptData }) {
    const t = useTranslations("cart.receipt")
    const tPayment = useTranslations("cart.payment")
    const tSizes = useTranslations("cart.items.sizes")
    const router = useRouter()
    const { locale, loadSampleCart } = useCartCheckout()
    const [copied, setCopied] = useState(false)

    const isIran = receipt.kind === "iran"

    const formatMoney = (formatted: string) =>
        formatMoneyDisplay(formatted, receipt.totals.currencyUnit, receipt.totals.currencyPosition)

    const gatewayName = receipt.gatewayId
        ? tPayment(`gateways.${receipt.gatewayId}.name`)
        : ""
    const shippingName = receipt.shippingId
        ? tPayment(`shippingMethods.${receipt.shippingId}.name`)
        : ""

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(receipt.referenceCode)
            setCopied(true)
            window.setTimeout(() => setCopied(false), 2000)
        } catch {
            void 0
        }
    }

    const handleRestartDemo = () => {
        loadSampleCart()
        router.push("/cart/")
    }

    return (
        <section aria-labelledby="cart-receipt-heading"
                 className="glass mx-auto flex w-full max-w-4xl flex-col gap-y-5
                            bg-primary-10/70 p-4 min-[420px]:p-5 md:gap-y-6 md:p-7"
        >
            <div className="flex flex-col items-start gap-3 border-b border-primary/15 pb-5
                            md:flex-row md:items-center md:justify-between"
            >
                <div className="flex min-w-0 flex-col gap-y-2">
                    <span className="inline-flex w-fit items-center gap-x-1.5 rounded-sm border
                                     border-success/40 bg-primary-20/70 px-2.5 py-1 text-xs
                                     font-bold text-success"
                    >
                        <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />
                        {isIran ? t("iranBadge") : t("intlBadge")}
                    </span>

                    <h2 id="cart-receipt-heading"
                        className="text-xl leading-tight font-extrabold text-primary md:text-2xl"
                    >
                        {isIran ? t("iranTitle") : t("intlTitle")}
                    </h2>

                    <p className="text-s leading-relaxed text-primary-80">
                        {isIran
                            ? t("iranDescription", { gateway: gatewayName })
                            : t("intlDescription", { destination: receipt.destinationSummary })
                        }
                    </p>
                </div>

                <div className="flex w-full shrink-0 items-center justify-between gap-x-3 rounded-sm
                                border border-accent/25 bg-accent/10 px-3.5 py-2.5 md:w-auto"
                >
                    <div className="flex flex-col">
                        <span className="text-[11px] font-semibold text-primary-80">
                            {t("referenceLabel")}
                        </span>
                        <span dir="ltr" className="text-m font-extrabold text-accent tabular-nums">
                            {receipt.referenceCode}
                        </span>
                    </div>

                    <BaseButton
                        type="button"
                        onClick={handleCopy}
                        title={copied ? t("copiedRef") : t("copyRef")}
                        iconPosition="start"
                        icon={
                            copied ? (
                                <Check aria-hidden="true" className="size-3.5 text-success" />
                            ) : (
                                <Copy aria-hidden="true" className="size-3.5" />
                            )
                        }
                        className="inline-flex min-h-8.5 items-center gap-x-1.5 border
                                   border-primary/25 bg-primary-10/70 px-2.5 py-1 text-xs
                                   font-bold text-primary transition-colors hover:border-accent
                                   hover:text-accent"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="flex min-w-0 flex-col gap-y-1.5 rounded-sm border border-primary/15
                                bg-primary-20/50 p-3.5"
                >
                    <span className="flex items-center gap-x-1.5 text-xs font-bold text-accent">
                        <UserRound aria-hidden="true" className="size-4 shrink-0" />
                        {t("recipientLabel")} &amp; {t("contactLabel")}
                    </span>
                    <p className="text-s font-bold text-primary wrap-break-word">
                        {receipt.recipientName}
                    </p>
                    <p dir="ltr" className="text-start text-xs text-primary-80 wrap-break-word">
                        {receipt.contactSummary}
                    </p>
                </div>

                <div className="flex min-w-0 flex-col gap-y-1.5 rounded-sm border border-primary/15
                                bg-primary-20/50 p-3.5"
                >
                    <span className="flex items-center gap-x-1.5 text-xs font-bold text-accent">
                        <MapPin aria-hidden="true" className="size-4 shrink-0" />
                        {t("destinationLabel")}
                    </span>
                    <p className="text-s leading-relaxed text-primary-90 wrap-break-word">
                        {receipt.destinationSummary}
                    </p>
                </div>

                {isIran && (
                    <>
                        <div className="flex min-w-0 flex-col gap-y-1 rounded-sm border border-primary/15
                                        bg-primary-20/50 p-3.5"
                        >
                            <span className="flex items-center gap-x-1.5 text-xs font-bold text-accent">
                                <CreditCard aria-hidden="true" className="size-4 shrink-0" />
                                {t("gatewayLabel")}
                            </span>
                            <p className="text-s font-bold text-primary">
                                {gatewayName}
                            </p>
                        </div>

                        <div className="flex min-w-0 flex-col gap-y-1 rounded-sm border border-primary/15
                                        bg-primary-20/50 p-3.5"
                        >
                            <span className="flex items-center gap-x-1.5 text-xs font-bold text-accent">
                                <Truck aria-hidden="true" className="size-4 shrink-0" />
                                {t("shippingMethodLabel")}
                            </span>
                            <p className="text-s font-bold text-primary">
                                {shippingName}
                            </p>
                        </div>
                    </>
                )}
            </div>

            <div className="flex flex-col gap-y-3 rounded-sm border border-primary/15 bg-primary-20/50 p-3.5 md:p-4">
                <h3 className="flex items-center gap-x-2 text-s font-extrabold text-primary">
                    <Package aria-hidden="true" className="size-4 text-accent" />
                    {t("itemsSummaryTitle")}
                </h3>

                <ul className="flex flex-col divide-y divide-primary/10">
                    {receipt.items.map(item => (
                        <li key={item.lineId}
                            className="flex flex-wrap items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-1"
                        >
                            <div className="flex min-w-0 flex-1 items-center gap-x-3">
                                <div className="relative size-12 shrink-0 overflow-hidden rounded-sm
                                                border border-primary/10 bg-primary-10/60 p-1.5"
                                >
                                    <Image
                                        src={item.product.image}
                                        alt={item.product.imageAlt}
                                        fill
                                        sizes="48px"
                                        className="object-contain"
                                    />
                                </div>

                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-s font-bold text-primary">
                                        {item.product.title}
                                    </p>
                                    <p className="text-xs text-primary-70">
                                        {item.colorLabel} · {tSizes(item.sizeId)} · ×{formatCartNumber(item.quantity, locale)}
                                    </p>
                                </div>
                            </div>

                            <span className="shrink-0 text-s font-extrabold text-primary tabular-nums">
                                <bdi>{formatMoney(item.lineTotalFormatted)}</bdi>
                            </span>
                        </li>
                    ))}
                </ul>

                <div className="flex flex-wrap items-baseline justify-between gap-2 border-t
                                border-primary/15 pt-3"
                >
                    <span className="text-s font-bold text-primary-80">
                        {isIran ? t("totalLabelIran") : t("totalLabelIntl")}
                    </span>

                    <span className="text-l font-extrabold text-accent tabular-nums md:text-xl">
                        <bdi>{formatMoney(receipt.totals.payableTotalFormatted)}</bdi>
                    </span>
                </div>
            </div>

            <div className="flex flex-col gap-2.5 min-[480px]:flex-row min-[480px]:flex-wrap">
                <Link
                    href="/products/"
                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-x-2
                               rounded-sm bg-accent px-5 py-2.5 text-s font-extrabold text-b
                               transition-colors duration-200 hover:bg-accent-tints-40"
                >
                    <ShoppingBag aria-hidden="true" className="size-4 shrink-0" />
                    <span>{t("backToShop")}</span>
                </Link>

                <Link
                    href="/account/orders/"
                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-x-2
                               rounded-sm border border-primary/25 bg-primary-20/60 px-5 py-2.5
                               text-s font-bold text-primary transition-colors duration-200
                               hover:border-accent hover:text-accent"
                >
                    <span>{t("viewOrders")}</span>
                </Link>

                <BaseButton
                    type="button"
                    onClick={handleRestartDemo}
                    title={t("newDemoOrder")}
                    iconPosition="start"
                    icon={<RotateCcw aria-hidden="true" className="size-4 shrink-0" />}
                    className="inline-flex min-h-11 items-center justify-center gap-x-2 border
                               border-primary/25 bg-primary-10/60 px-4 py-2.5 text-xs
                               font-bold text-primary-80 transition-colors duration-200
                               hover:border-accent hover:text-accent"
                />
            </div>
        </section>
    )
}
