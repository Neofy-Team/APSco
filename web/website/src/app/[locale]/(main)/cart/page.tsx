import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import CartPage from "@/features/cart/CartPage"
import { buildLocaleAlternates, resolveStaticLocale } from "@/i18n/static"

type CartRouteProps = {
    params: Promise<{ locale: string }>,
}

export async function generateMetadata({ params }: CartRouteProps): Promise<Metadata> {
    const locale = resolveStaticLocale((await params).locale)
    const t = await getTranslations({ locale, namespace: "cart.meta" })

    return {
        title: t("cartTitle"),
        description: t("cartDescription"),
        alternates: buildLocaleAlternates("/cart/"),
        robots: { index: false, follow: false },
    }
}

export default async function Cart({ params }: CartRouteProps) {
    resolveStaticLocale((await params).locale)

    return <CartPage />
}
