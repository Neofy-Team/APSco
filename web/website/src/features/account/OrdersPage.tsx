"use client"

import { useState } from "react"
import { Search } from "lucide-react"
import { useTranslations } from "next-intl"
import BaseButton from "@/components/Ui/BaseButton"
import BaseInput from "@/components/Ui/BaseInput"
import { normalizePhoneDigits } from "@/lib/phone"
import { useAccountCatalog } from "./AccountShell"
import OrderList from "./components/OrderList"
import { filterOrders, orderStatuses, type OrderStatus } from "./model"
import { panelClass, secondaryButton, tabClass } from "./styles"

export default function OrdersPage() {
    const t = useTranslations("account")
    const { orders } = useAccountCatalog()
    const [status, setStatus] = useState<OrderStatus | "all">("all")
    const [query, setQuery] = useState("")
    const matches = filterOrders(orders, status, normalizePhoneDigits(query))

    return (
        <section aria-label={t("nav.orders")} className={panelClass}>
            <div className="flex flex-col gap-4 border-b border-primary/15 p-4 md:p-5">
                <BaseInput
                    type="search"
                    aria-label={t("search")}
                    placeholder={t("search")}
                    icon={<Search aria-hidden="true" className="size-5" />}
                    value={query}
                    onChange={event => setQuery(event.target.value)}
                    inputClassName="text-s! placeholder:text-primary-80!"
                />
                <div className="flex flex-wrap gap-1">
                    {(["all", ...orderStatuses] as const).map(item => (
                        <BaseButton
                            key={item}
                            title={item === "all" ? t("all") : t(`status.${item}`)}
                            ariaPressed={status === item}
                            onClick={() => setStatus(item)}
                            className={tabClass}
                        />
                    ))}
                </div>
            </div>
            {matches.length > 0 ? (
                <OrderList orders={matches} />
            ) : (
                <div role="status" className="flex flex-col items-center gap-4 p-10 text-center">
                    <p>{t("noOrders")}</p>
                    <BaseButton
                        title={t("clear")}
                        className={secondaryButton}
                        onClick={() => {
                            setStatus("all")
                            setQuery("")
                        }}
                    />
                </div>
            )}
        </section>
    )
}
