import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import ContactUsPage from "@/features/contact-us/ContactUsPage"
import { buildLocaleAlternates, resolveStaticLocale } from "@/i18n/static"

type ContactRouteProps = {
    params: Promise<{ locale: string }>,
}

export async function generateMetadata({ params }: ContactRouteProps): Promise<Metadata> {
    const locale = resolveStaticLocale((await params).locale)
    const t = await getTranslations({ locale, namespace: "contact.meta" })

    return {
        title: t("title"),
        description: t("description"),
        alternates: buildLocaleAlternates("/contact-us/"),
    }
}

export default async function ContactUs({ params }: ContactRouteProps) {
    resolveStaticLocale((await params).locale)

    return <ContactUsPage />
}
