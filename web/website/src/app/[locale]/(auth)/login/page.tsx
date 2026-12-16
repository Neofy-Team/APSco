import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import LoginPage from "@/features/auth/login/LoginPage"
import { buildLocaleAlternates, resolveStaticLocale } from "@/i18n/static"

type LoginRouteProps = {
    params: Promise<{ locale: string }>,
}

export async function generateMetadata({ params }: LoginRouteProps): Promise<Metadata> {
    const locale = resolveStaticLocale((await params).locale)
    const t = await getTranslations({ locale, namespace: "auth.login" })

    return {
        title: t("metaTitle"),
        description: t("metaDescription"),
        alternates: buildLocaleAlternates("/login/"),
    }
}

export default async function Login({ params }: LoginRouteProps) {
    resolveStaticLocale((await params).locale)

    return <LoginPage />
}
