import type { Metadata } from "next"
import type { ReactNode } from "react"
import { getTranslations } from "next-intl/server"
import AccountShell from "@/features/account/AccountShell"
import { getLocalizedProductsCatalogMeta } from "@/features/products/products"
import { resolveStaticLocale } from "@/i18n/static"
import { getMenuCategories } from "@/lib/menuCategories"

type AccountLayoutProps = {
    children: ReactNode,
    params: Promise<{ locale: string }>,
}

export async function generateMetadata({ params }: Omit<AccountLayoutProps, "children">): Promise<Metadata> {
    const locale = resolveStaticLocale((await params).locale)
    const t = await getTranslations({ locale, namespace: "account" })

    return {
        title: { default: t("title"), template: `%s | ${t("title")} | APSco` },
        description: t("local"),
        robots: { index: false, follow: false },
    }
}

export default async function AccountLayout({ children, params }: AccountLayoutProps) {
    resolveStaticLocale((await params).locale)
    const [categories, catalogMeta] = await Promise.all([getMenuCategories(), getLocalizedProductsCatalogMeta()])

    return (
        <AccountShell categories={categories} catalogMeta={catalogMeta}>
            {children}
        </AccountShell>
    )
}
