"use client"

import Image from "next/image"
import {
    Boxes,
    Building2,
    CreditCard,
    Landmark,
    MapPin,
    Package,
    Pencil,
    Phone,
    ShieldCheck,
    Truck,
    UserRound,
} from "lucide-react"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { useCartCheckout } from "./CartCheckoutContext"
import SelectableOptionGroup, { type SelectableCardItem } from "./components/SelectableOptionGroup"
import {
    PAYMENT_GATEWAY_IDS,
    SHIPPING_METHOD_IDS,
    formatCartNumber,
    formatMoneyDisplay,
    type PaymentGatewayId,
    type ShippingMethodId,
} from "./model"

const GATEWAY_ICONS: Record<PaymentGatewayId, typeof CreditCard> = {
    saman: Landmark,
    mellat: ShieldCheck,
    zarinpal: CreditCard,
}

const SHIPPING_ICONS: Record<ShippingMethodId, typeof Truck> = {
    express: Truck,
    freight: Boxes,
    pickup: Building2,
}

export default function CartPaymentPage() {
    const t = useTranslations("cart.payment")
    const tSizes = useTranslations("cart.items.sizes")
    const {
        locale,
        region,
        items,
        totals,
        iranInfo,
        selectedGateway,
        setSelectedGateway,
        selectedShipping,
        setSelectedShipping,
    } = useCartCheckout()

    if (region === "international") return null

    const gatewayOptions: SelectableCardItem<PaymentGatewayId>[] = PAYMENT_GATEWAY_IDS.map(id => {
        const Icon = GATEWAY_ICONS[id]
        return {
            id,
            title: t(`gateways.${id}.name`),
            badge: t(`gateways.${id}.badge`),
            description: t(`gateways.${id}.description`),
            icon: <Icon aria-hidden="true" className="size-5" />,
        }
    })

    const shippingOptions: SelectableCardItem<ShippingMethodId>[] = SHIPPING_METHOD_IDS.map(id => {
        const Icon = SHIPPING_ICONS[id]
        return {
            id,
            title: t(`shippingMethods.${id}.name`),
            badge: t(`shippingMethods.${id}.costLabel`),
            meta: t(`shippingMethods.${id}.eta`),
            description: t(`shippingMethods.${id}.description`),
            icon: <Icon aria-hidden="true" className="size-5" />,
        }
    })

    const formatMoney = (formatted: string) =>
        formatMoneyDisplay(formatted, totals.currencyUnit, totals.currencyPosition)

    return (
        <section aria-label={t("gatewaySectionTitle")}
                 className="glass flex min-w-0 flex-col gap-y-6 bg-primary-10/70 p-3.5
                            min-[420px]:p-4 md:p-6"
        >
            <div className="flex flex-col gap-y-3 rounded-sm border border-primary/15
                            bg-primary-20/50 p-3.5 md:p-4"
            >
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="flex items-center gap-x-2 text-s font-extrabold text-primary md:text-m">
                        <MapPin aria-hidden="true" className="size-4.5 shrink-0 text-accent" />
                        <span>{t("recipientSummaryTitle")}</span>
                    </h2>

                    <Link
                        href="/cart/information/"
                        className="inline-flex items-center gap-x-1.5 rounded-sm border
                                   border-primary/25 bg-primary-10/60 px-2.5 py-1 text-xs
                                   font-bold text-accent transition-colors duration-200
                                   hover:border-accent hover:bg-accent/10"
                    >
                        <Pencil aria-hidden="true" className="size-3.5 shrink-0" />
                        <span>{t("editInfo")}</span>
                    </Link>
                </div>

                {iranInfo.fullName && (
                    <div className="flex flex-col gap-y-1.5 text-xs text-primary-90 md:text-s">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                            <span className="inline-flex items-center gap-x-1.5 font-bold text-primary">
                                <UserRound aria-hidden="true" className="size-3.5 text-accent" />
                                {iranInfo.fullName}
                            </span>

                            <span dir="ltr" className="inline-flex items-center gap-x-1.5 text-primary-80 tabular-nums">
                                <Phone aria-hidden="true" className="size-3.5 text-accent" />
                                {iranInfo.phone}
                            </span>
                        </div>

                        <p className="leading-relaxed text-primary-80 wrap-break-word">
                            {[iranInfo.province, iranInfo.city, iranInfo.address].filter(Boolean).join("، ")}
                            {iranInfo.postalCode && (
                                <>
                                    {" "}
                                    <bdi dir="ltr" className="font-semibold text-primary-70 tabular-nums">
                                        ({iranInfo.postalCode})
                                    </bdi>
                                </>
                            )}
                        </p>
                    </div>
                )}
            </div>

            <SelectableOptionGroup
                heading={t("gatewaySectionTitle")}
                subtitle={t("gatewaySectionSubtitle")}
                items={gatewayOptions}
                selectedId={selectedGateway}
                onSelect={setSelectedGateway}
            />

            <SelectableOptionGroup
                heading={t("shippingSectionTitle")}
                subtitle={t("shippingSectionSubtitle")}
                items={shippingOptions}
                selectedId={selectedShipping}
                onSelect={setSelectedShipping}
            />

            <div className="flex flex-col gap-y-3 border-t border-primary/15 pt-5">
                <h3 className="flex items-center gap-x-2 text-s font-extrabold text-primary md:text-m">
                    <Package aria-hidden="true" className="size-4.5 text-accent" />
                    <span>
                        {t("orderItemsReviewTitle", {
                            count: formatCartNumber(totals.itemCount, locale),
                        })}
                    </span>
                </h3>

                <ul className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                    {items.map(item => (
                        <li key={item.lineId}
                            className="flex min-w-0 items-center justify-between gap-3 rounded-sm
                                       border border-primary/15 bg-primary-20/50 p-2.5"
                        >
                            <div className="flex min-w-0 flex-1 items-center gap-x-2.5">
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
                                    <p className="truncate text-xs font-bold text-primary md:text-s">
                                        {item.product.title}
                                    </p>
                                    <p className="truncate text-xs text-primary-70">
                                        {item.colorLabel} · {tSizes(item.sizeId)} · ×{formatCartNumber(item.quantity, locale)}
                                    </p>
                                </div>
                            </div>

                            <span className="shrink-0 text-xs font-extrabold text-primary tabular-nums md:text-s">
                                <bdi>{formatMoney(item.lineTotalFormatted)}</bdi>
                            </span>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    )
}
