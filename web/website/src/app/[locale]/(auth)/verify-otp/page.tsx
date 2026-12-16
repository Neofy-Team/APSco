import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import VerifyOtpPage from "@/features/auth/verify-otp/VerifyOtpPage"
import { buildLocaleAlternates, resolveStaticLocale } from "@/i18n/static"

type VerifyOtpRouteProps = {
    params: Promise<{ locale: string }>,
}

export async function generateMetadata({ params }: VerifyOtpRouteProps): Promise<Metadata> {
    const locale = resolveStaticLocale((await params).locale)
    const t = await getTranslations({ locale, namespace: "auth.verifyOtp" })

    return {
        title: t("metaTitle"),
        description: t("metaDescription"),
        alternates: buildLocaleAlternates("/verify-otp/"),
    }
}

export default async function VerifyOtp({ params }: VerifyOtpRouteProps) {
    resolveStaticLocale((await params).locale)

    return <VerifyOtpPage />
}
