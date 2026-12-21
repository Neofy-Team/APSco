"use client"

import Image from "next/image"
import { useState } from "react"
import { ChevronRight, CircleCheck, Clock3, TimerOff, Truck } from "lucide-react"
import { useFormatter, useTranslations } from "next-intl"
import BaseButton from "@/components/Ui/BaseButton"
import type { OrderStatus } from "../model"
import type { PreviewOrder } from "../preview"
import PanelDialog from "./PanelDialog"

const labels = {
    shipped: { Icon: Truck, color: "bg-accent/15 text-accent-tints-40" },
    paid: { Icon: CircleCheck, color: "bg-success/10 text-success" },
    awaiting_payment: { Icon: Clock3, color: "bg-primary/10 text-primary" },
    expired: { Icon: TimerOff, color: "bg-danger/10 text-danger" },
}

function Status({ status }: { status: OrderStatus }) {
    const t = useTranslations("account.status")
    const { Icon, color } = labels[status]

    return (
        <span className={`inline-flex w-fit items-center gap-1.5 rounded-sm px-2 py-1 text-xs font-bold ${color}`}>
            <Icon aria-hidden="true" className="size-4 shrink-0" />
            {t(status)}
        </span>
    )
}

function Amount({ order }: { order: PreviewOrder }) {
    const { currencyPosition, currencyUnit, priceFormatted } = order.product
    return (
        <bdi className="whitespace-nowrap text-s font-bold">
            {currencyPosition === "prefix" ? `${currencyUnit} ${priceFormatted}` : `${priceFormatted} ${currencyUnit}`}
        </bdi>
    )
}

export function OrderDialog({ order, onClose }: { order: PreviewOrder, onClose: () => void }) {
    const t = useTranslations("account")
    const format = useFormatter()
    const { product } = order
    const details = [
        { label: t("number"), value: <bdi>{order.id}</bdi> },
        { label: t("date"), value: format.dateTime(new Date(order.date), { dateStyle: "long", timeZone: "UTC" }) },
    ]
    if (order.tracking) details.push({ label: t("tracking"), value: <bdi>{order.tracking}</bdi> })
    details.push({ label: t("amount"), value: <Amount order={order} /> })

    return (
        <PanelDialog title={t("details")} onClose={onClose}>
            <div className="flex items-center gap-4">
                <Image
                    src={product.image}
                    alt=""
                    width={96}
                    height={96}
                    className="size-20 rounded-sm bg-primary-10/50 object-contain p-2 md:size-24"
                />
                <div className="flex min-w-0 flex-col items-start gap-2">
                    <h3 className="text-s leading-relaxed font-bold">{product.title}</h3>
                    <Status status={order.status} />
                </div>
            </div>
            <dl className="mt-4 divide-y divide-primary/10">
                {details.map(({ label, value }) => (
                    <div key={label} className="flex flex-wrap justify-between gap-2 py-3 text-s">
                        <dt className="text-primary-80">{label}</dt>
                        <dd className="font-bold">{value}</dd>
                    </div>
                ))}
            </dl>
        </PanelDialog>
    )
}

export default function OrderList({ orders }: { orders: PreviewOrder[] }) {
    const t = useTranslations("account")
    const format = useFormatter()
    const [selected, setSelected] = useState<PreviewOrder | null>(null)

    return (
        <>
            <ul className="divide-y divide-primary/10">
                {orders.map(order => (
                    <li key={order.id}
                        className="relative grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2
                                   px-4 py-4 transition-colors hover:bg-primary/5 md:grid-cols-[auto_minmax(0,1fr)_auto_auto]
                                   md:px-5"
                    >
                        <Image
                            src={order.product.image}
                            alt=""
                            width={64}
                            height={64}
                            className="size-14 rounded-sm border border-primary/10 bg-primary-10/60 object-contain p-1.5 md:size-16"
                        />
                        <div className="min-w-0">
                            <p className="truncate text-s font-bold md:text-m">{order.name}</p>
                            <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-primary-80">
                                <bdi>{order.id}</bdi>
                                <time dateTime={order.date}>
                                    {format.dateTime(new Date(order.date), { dateStyle: "medium", timeZone: "UTC" })}
                                </time>
                            </div>
                        </div>
                        <div className="col-span-3 flex flex-wrap items-center justify-between gap-2 md:col-span-1 md:flex-col md:items-end">
                            <Status status={order.status} />
                            <Amount order={order} />
                        </div>
                        <BaseButton
                            ariaLabel={`${t("details")} ${order.id}`}
                            onClick={() => setSelected(order)}
                            icon={<ChevronRight aria-hidden="true" className="size-5 rtl:rotate-180" />}
                            className="col-start-3 row-start-1 text-accent after:absolute after:inset-0
                                       focus-visible:outline-none focus-visible:after:ring-2
                                       focus-visible:after:ring-accent focus-visible:after:ring-inset md:col-start-4"
                        />
                    </li>
                ))}
            </ul>
            {selected && <OrderDialog order={selected} onClose={() => setSelected(null)} />}
        </>
    )
}
