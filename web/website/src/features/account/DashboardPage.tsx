"use client"

import { useState } from "react"
import { ArrowRight, Check, ChevronRight, Truck } from "lucide-react"
import { useTranslations } from "next-intl"
import BaseButton from "@/components/Ui/BaseButton"
import { Link } from "@/i18n/navigation"
import { useAccountCatalog } from "./AccountShell"
import OrderList, { OrderDialog } from "./components/OrderList"
import SectionHeader from "./components/SectionHeader"
import ShipmentArt from "./components/ShipmentArt"
import { NoticeList } from "./NotificationsPage"
import { panelClass, primaryButton } from "./styles"

export default function DashboardPage() {
    const t = useTranslations("account")
    const { orders } = useAccountCatalog()
    const [showDetails, setShowDetails] = useState(false)
    const latest = orders[0]

    return (
        <>
            {latest?.status === "shipped" && (
                <section className="glass relative isolate flex min-w-0 flex-col items-start gap-4 bg-primary-10/80
                                    bg-linear-to-l from-accent-shades-30/85 to-primary-10/30 p-5 md:gap-5 md:p-7
                                    lg:px-8 rtl:bg-linear-to-r"
                >
                    <ShipmentArt />
                    <div className="relative flex w-full flex-col items-start gap-3 md:w-[55%]">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-s font-bold text-accent-tints-60 max-md:w-1/2">
                            <span>{t("latest")}</span>
                            <bdi className="font-medium tabular-nums text-primary-90">{latest.id}</bdi>
                        </div>
                        <h2 className="text-xl leading-snug font-bold text-balance text-primary max-md:w-[55%] md:text-2xl">
                            {t("headline")}
                        </h2>
                    </div>
                    <ol className="relative flex w-full max-w-[23rem] items-start md:w-[49%]">
                        {(["placed", "status.paid", "status.shipped"] as const).map((step, index) => {
                            const Icon = index === 2 ? Truck : Check
                            return (
                                <li key={step} className="relative flex flex-1 flex-col items-center gap-2 text-center">
                                    {index < 2 && (
                                        <span aria-hidden="true" className="absolute start-1/2 top-4 h-px w-full bg-accent" />
                                    )}
                                    <span className="relative grid size-8 place-items-center rounded-full bg-accent
                                                     text-primary-10 ring-4 ring-primary-20"
                                    >
                                        <Icon aria-hidden="true" className="size-4.5" />
                                    </span>
                                    <span className="text-xs font-bold text-primary-100">{t(step)}</span>
                                </li>
                            )
                        })}
                    </ol>
                    <BaseButton
                        title={t("details")}
                        className={`relative max-md:w-full ${primaryButton}`}
                        icon={<ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />}
                        onClick={() => setShowDetails(true)}
                    />
                </section>
            )}
            <div className="grid min-w-0 gap-3 md:gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
                <section className={panelClass}>
                    <SectionHeader title={t("recent")} href="/account/orders/" />
                    <OrderList orders={orders.slice(0, 3)} />
                </section>
                <section className={panelClass}>
                    <SectionHeader title={t("nav.notifications")} href="/account/notifications/" />
                    <NoticeList compact />
                </section>
            </div>
            <Link
                href="/products/"
                className="group glass flex items-center justify-between bg-primary-10/65 px-5 py-4
                           text-s font-bold text-accent-tints-40 transition-colors hover:bg-primary-10/80"
            >
                {t("shop")}
                <ChevronRight aria-hidden="true" className="size-5 rtl:rotate-180" />
            </Link>
            {showDetails && latest && <OrderDialog order={latest} onClose={() => setShowDetails(false)} />}
        </>
    )
}
