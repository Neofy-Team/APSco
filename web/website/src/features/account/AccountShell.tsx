"use client"

import { createContext, useContext, useMemo, type ReactNode } from "react"
import { useSelectedLayoutSegment } from "next/navigation"
import { Bell, ChevronRight, Heart, LayoutDashboard, MapPin, Package, Pencil, UserRound } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import Breadcrumb from "@/components/Shared/General/Breadcrumb"
import { buildStoreProducts, type ProductItem, type ProductsCatalogMeta } from "@/features/products/products"
import { formatLocalizedNumber } from "@/features/products/price-range"
import { Link } from "@/i18n/navigation"
import type { MenuCategory } from "@/lib/menuCategories"
import { getPreviewOrders, sampleOrders, unreadCount, type PreviewOrder } from "./preview"
import { usePanel } from "./store"

const sections = [
    { key: "dashboard", Icon: LayoutDashboard },
    { key: "orders", Icon: Package },
    { key: "addresses", Icon: MapPin },
    { key: "notifications", Icon: Bell },
    { key: "favorites", Icon: Heart },
    { key: "profile", Icon: UserRound },
] as const

type AccountShellProps = {
    categories: MenuCategory[],
    catalogMeta: ProductsCatalogMeta,
    children: ReactNode,
}

type Catalog = { orders: PreviewOrder[], favorites: ProductItem[] }
const CatalogContext = createContext<Catalog>({ orders: [], favorites: [] })

export function useAccountCatalog() {
    return useContext(CatalogContext)
}

function UserBadge() {
    const { profile } = usePanel()
    const t = useTranslations("account")

    return (
        <Link
            href="/account/profile/"
            aria-label={t("nav.profile")}
            className="group flex min-w-0 items-center gap-3 border-b border-primary/15 px-4 py-3
                       transition-colors hover:bg-primary/5 lg:py-6 xl:px-5"
        >
            <span className="grid size-11 shrink-0 place-items-center rounded-full border border-accent/50
                             bg-accent/15 text-l font-bold text-accent-tints-40 ring-1 ring-accent/20
                             ring-offset-2 ring-offset-primary-20 lg:size-13"
            >
                {profile.name ? Array.from(profile.name)[0] : <UserRound aria-hidden="true" className="size-6" />}
            </span>
            <span className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
                <span className="max-w-full truncate text-m font-bold">{profile.name || t("guest")}</span>
                <span dir={profile.phone ? "ltr" : undefined} className="max-w-full truncate text-xs text-primary-90">
                    {profile.phone || t("title")}
                </span>
            </span>
            <Pencil aria-hidden="true" className="size-4 shrink-0 text-accent group-hover:text-primary" />
        </Link>
    )
}

export default function AccountShell({ categories, catalogMeta, children }: AccountShellProps) {
    const t = useTranslations("account")
    const locale = useLocale()
    const segment = useSelectedLayoutSegment()
    const active = sections.find(item => item.key === segment)?.key ?? "dashboard"
    const { favorites, read } = usePanel()
    const unread = unreadCount(read)
    const catalog = useMemo(() => {
        const ids = new Set([...sampleOrders.map(order => order.productId), ...favorites])
        const products = buildStoreProducts(categories, catalogMeta, locale, ids)
        const byId = new Map(products.map(product => [product.id, product]))

        return {
            orders: getPreviewOrders(byId),
            favorites: favorites.flatMap(id => byId.get(id) ?? []),
        }
    }, [categories, catalogMeta, favorites, locale])

    return (
        <main className="mx-auto grid max-w-[100rem] items-start gap-3 md:gap-4
                         lg:grid-cols-[16rem_minmax(0,1fr)] xl:grid-cols-[18.5rem_minmax(0,1fr)]"
        >
            <aside className="glass min-w-0 bg-primary-10/80 lg:sticky lg:top-28">
                <UserBadge />
                <nav aria-label={t("title")} className="grid grid-cols-3 gap-1 p-2 md:grid-cols-6 lg:grid-cols-1 lg:gap-1.5 lg:p-3">
                    {sections.map(({ key, Icon }) => (
                        <Link
                            key={key}
                            href={key === "dashboard" ? "/account/" : `/account/${key}/`}
                            aria-current={key === active ? "page" : undefined}
                            className={`relative flex min-h-15 min-w-0 flex-col items-center justify-center gap-1.5
                                        rounded-sm border px-1 py-2 text-center text-xs leading-snug font-bold
                                        [overflow-wrap:anywhere] transition-colors lg:min-h-13 lg:flex-row
                                        lg:justify-start lg:gap-3 lg:px-3 lg:text-start lg:text-s
                                        ${key === active
                                            ? "border-accent/40 bg-accent/15 text-accent-tints-40"
                                            : "border-transparent text-primary-90 hover:bg-primary/10 hover:text-primary"}`}
                        >
                            <Icon aria-hidden="true" className="size-5 shrink-0" />
                            {t(`nav.${key}`)}
                            {key === "notifications" && unread > 0 ? (
                                <span className="absolute end-1 top-1 min-w-5 rounded-full bg-accent px-1
                                                 text-xs leading-5 text-b lg:static lg:ms-auto"
                                >
                                    {formatLocalizedNumber(unread, locale)}
                                </span>
                            ) : key === active && (
                                <ChevronRight aria-hidden="true" className="ms-auto hidden size-4 rtl:rotate-180 lg:block" />
                            )}
                        </Link>
                    ))}
                </nav>
                <p className="hidden border-t border-primary/10 px-5 py-4 text-xs leading-6 text-primary-80 lg:block">
                    {t("local")}
                </p>
            </aside>

            <div className="flex min-w-0 flex-col gap-3 md:gap-4">
                <header className="glass flex items-center justify-between gap-2 bg-primary-10/65 px-4 py-3 md:px-6 md:py-4">
                    <div className="min-w-0">
                        <Breadcrumb items={[{ label: t("title"), href: "/account/" }, { label: t(`nav.${active}`) }]} />
                        <h1 className="mt-1 text-xl leading-tight font-bold [overflow-wrap:anywhere] md:text-2xl">
                            {t(`nav.${active}`)}
                        </h1>
                    </div>
                    <span className="shrink-0 rounded-sm border border-accent/30 bg-accent/10 px-2.5 py-1
                                     text-xs font-bold text-accent-tints-40"
                    >
                        {t("preview")}
                    </span>
                </header>
                <CatalogContext.Provider value={catalog}>
                    {children}
                </CatalogContext.Provider>
                <p className="glass bg-primary-10/70 px-4 py-3 text-xs leading-5 text-primary-90 lg:hidden">
                    {t("local")}
                </p>
            </div>
        </main>
    )
}
