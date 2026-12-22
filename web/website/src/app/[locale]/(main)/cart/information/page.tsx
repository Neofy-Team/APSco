import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import CartInformationPage from "@/features/cart/CartInformationPage"
import { buildLocaleAlternates, resolveStaticLocale } from "@/i18n/static"

type CartInformationRouteProps = {
    params: Promise<{ locale: string }>,
}

export async function generateMetadata({ params }: CartInformationRouteProps): Promise<Metadata> {
    const locale = resolveStaticLocale((await params).locale)
    const t = await getTranslations({ locale, namespace: "cart.meta" })

    return {
        title: t("infoTitle"),
        description: t("infoDescription"),
        alternates: buildLocaleAlternates("/cart/information/"),
        robots: { index: false, follow: false },
    }
}

export default async function CartInformation({ params }: CartInformationRouteProps) {
    resolveStaticLocale((await params).locale)

    return <CartInformationPage />
}
