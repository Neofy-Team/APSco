"use client"

import { useState } from "react"
import { Bell, CheckCheck, CircleCheck, Clock3, Mail, MailOpen, TimerOff, Truck } from "lucide-react"
import { useFormatter, useTranslations } from "next-intl"
import BaseButton from "@/components/Ui/BaseButton"
import { useAccountCatalog } from "./AccountShell"
import { OrderDialog } from "./components/OrderList"
import { notices, unreadCount, type PreviewOrder } from "./preview"
import { updatePanel, usePanel } from "./store"
import { panelClass, tabClass } from "./styles"

const icons = { sent: Truck, payment: CircleCheck, pending: Clock3, expired: TimerOff }

function mark(id: string, read: boolean) {
    updatePanel(panel => ({
        ...panel,
        read: read ? [...new Set([...panel.read, id])] : panel.read.filter(item => item !== id),
    }))
}

export function NoticeList({ compact = false, unreadOnly = false }: { compact?: boolean, unreadOnly?: boolean }) {
    const t = useTranslations("account")
    const format = useFormatter()
    const { orders } = useAccountCatalog()
    const { read } = usePanel()
    const [selected, setSelected] = useState<PreviewOrder | null>(null)
    const items = compact ? notices.slice(0, 3) : notices.filter(item => !unreadOnly || !read.includes(item.id))

    if (!items.length && !selected) {
        return (
            <p role="status" className="flex flex-col items-center gap-3 p-10 text-center">
                <Bell aria-hidden="true" className="size-8 text-accent" />
                {t("caughtUp")}
            </p>
        )
    }

    return (
        <>
            <ul className="divide-y divide-primary/10">
                {items.map(item => {
                    const order = orders.find(value => value.id === item.orderId)
                    const seen = read.includes(item.id)
                    const Icon = icons[item.id]
                    const ReadIcon = seen ? Mail : MailOpen
                    const label = t(`notice.${item.id}`)

                    return (
                        <li key={item.id} className="flex items-center gap-1 px-4 transition-colors hover:bg-primary/5 md:px-5">
                            <button type="button"
                                    onClick={() => {
                                        mark(item.id, true)
                                        if (order) setSelected(order)
                                    }}
                                    className="flex min-h-24 min-w-0 flex-1 cursor-pointer items-center gap-3 py-4 text-start"
                            >
                                <span className="relative grid size-10 shrink-0 place-items-center rounded-sm
                                                 border border-accent/15 bg-accent/10 text-accent"
                                >
                                    <Icon aria-hidden="true" className="size-5" />
                                    {!seen && (
                                        <span className="absolute -end-1 -top-1 size-2.5 rounded-full bg-accent ring-2 ring-primary-20">
                                            <span className="sr-only">{t("unread")}</span>
                                        </span>
                                    )}
                                </span>
                                <span className="flex min-w-0 flex-col gap-1">
                                    <span className={`text-s ${seen ? "text-primary-80" : "font-bold text-primary"}`}>
                                        {label}
                                    </span>
                                    {!compact && (
                                        <span className="text-s leading-relaxed text-primary-90">
                                            {t(`body.${item.id}`, { id: item.orderId })}
                                        </span>
                                    )}
                                    <time dateTime={item.date} className="text-xs text-primary-80">
                                        {format.dateTime(new Date(item.date), { dateStyle: "medium", timeZone: "UTC" })}
                                    </time>
                                </span>
                            </button>
                            {!compact && (
                                <BaseButton
                                    ariaLabel={`${t(seen ? "markUnread" : "markRead")} · ${label}`}
                                    className="grid size-11 shrink-0 place-items-center text-accent hover:bg-accent/10"
                                    icon={<ReadIcon aria-hidden="true" className="size-5" />}
                                    onClick={() => mark(item.id, !seen)}
                                />
                            )}
                        </li>
                    )
                })}
            </ul>
            {selected && <OrderDialog order={selected} onClose={() => setSelected(null)} />}
        </>
    )
}

export default function NotificationsPage() {
    const t = useTranslations("account")
    const { read } = usePanel()
    const [unreadOnly, setUnreadOnly] = useState(false)

    return (
        <section aria-label={t("nav.notifications")} className={panelClass}>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-primary/15 p-3 md:px-5">
                <div className="flex gap-1">
                    <BaseButton
                        title={t("all")}
                        className={tabClass}
                        ariaPressed={!unreadOnly}
                        onClick={() => setUnreadOnly(false)}
                    />
                    <BaseButton
                        title={t("unread")}
                        className={tabClass}
                        ariaPressed={unreadOnly}
                        onClick={() => setUnreadOnly(true)}
                    />
                </div>
                <BaseButton
                    title={t("markAll")}
                    disabled={!unreadCount(read)}
                    onClick={() => updatePanel(panel => ({ ...panel, read: notices.map(item => item.id) }))}
                    icon={<CheckCheck aria-hidden="true" className="size-5" />}
                    className="inline-flex min-h-11 items-center gap-2 px-2 text-s font-bold text-accent
                               hover:text-primary disabled:text-primary-80"
                />
            </div>
            <NoticeList unreadOnly={unreadOnly} />
        </section>
    )
}
