import { getTranslations } from "next-intl/server"
import NotificationsPage from "@/features/account/NotificationsPage"
import { resolveStaticLocale } from "@/i18n/static"

type RouteProps = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: RouteProps) {
    const locale = resolveStaticLocale((await params).locale)
    const t = await getTranslations({ locale, namespace: "account.nav" })

    return { title: t("notifications") }
}

export default async function Page({ params }: RouteProps) {
    resolveStaticLocale((await params).locale)
    return <NotificationsPage />
}
