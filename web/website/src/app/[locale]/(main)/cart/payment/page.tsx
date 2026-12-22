import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import CartPaymentPage from "@/features/cart/CartPaymentPage"
import { buildLocaleAlternates, resolveStaticLocale } from "@/i18n/static"

type CartPaymentRouteProps = {
    params: Promise<{ locale: string }>,
}

export async function generateMetadata({ params }: CartPaymentRouteProps): Promise<Metadata> {
    const locale = resolveStaticLocale((await params).locale)
    const t = await getTranslations({ locale, namespace: "cart.meta" })

    return {
        title: t("paymentTitle"),
        description: t("paymentDescription"),
        alternates: buildLocaleAlternates("/cart/payment/"),
        robots: { index: false, follow: false },
    }
}

export default async function CartPayment({ params }: CartPaymentRouteProps) {
    resolveStaticLocale((await params).locale)

    return <CartPaymentPage />
}
