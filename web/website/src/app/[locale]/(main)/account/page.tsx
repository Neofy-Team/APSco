import { getTranslations } from "next-intl/server"
import DashboardPage from "@/features/account/DashboardPage"
import { resolveStaticLocale } from "@/i18n/static"

type RouteProps = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: RouteProps) {
    const locale = resolveStaticLocale((await params).locale)
    const t = await getTranslations({ locale, namespace: "account.nav" })

    return { title: t("dashboard") }
}

export default async function Page({ params }: RouteProps) {
    resolveStaticLocale((await params).locale)
    return <DashboardPage />
}
