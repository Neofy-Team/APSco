import type { Metadata } from "next"
import type { ReactNode } from "react"
import { getTranslations } from "next-intl/server"
import CartShell from "@/features/cart/CartShell"
import { getLocalizedProductsCatalogMeta } from "@/features/products/products"
import { resolveStaticLocale } from "@/i18n/static"
import { getMenuCategories } from "@/lib/menuCategories"

type CartLayoutProps = {
    children: ReactNode,
    params: Promise<{ locale: string }>,
}

export async function generateMetadata({ params }: Omit<CartLayoutProps, "children">): Promise<Metadata> {
    const locale = resolveStaticLocale((await params).locale)
    const t = await getTranslations({ locale, namespace: "cart.meta" })

    return {
        title: { default: t("cartTitle"), template: `%s | ${t("cartTitle")} | APSco` },
        description: t("cartDescription"),
        robots: { index: false, follow: false },
    }
}

export default async function CartLayout({ children, params }: CartLayoutProps) {
    const locale = resolveStaticLocale((await params).locale)
    const [categories, catalogMeta] = await Promise.all([
        getMenuCategories(),
        getLocalizedProductsCatalogMeta(),
    ])

    return (
        <CartShell categories={categories} catalogMeta={catalogMeta} locale={locale}>
            {children}
        </CartShell>
    )
}
