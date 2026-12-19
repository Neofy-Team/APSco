import { notFound } from "next/navigation"
import { getTranslations } from "next-intl/server"
import StatusPage from "@/features/errors/StatusPage"
import { errorKinds, kinds } from "@/features/errors/kinds"
import { resolveStaticLocale } from "@/i18n/static"

export const dynamicParams = false

export function generateStaticParams() {
    return kinds.map(kind => ({ kind }))
}

type Props = { params: Promise<{ locale: string, kind: string }> }

async function resolvePage({ params }: Props) {
    const route = await params
    const locale = resolveStaticLocale(route.locale)
    const kind = kinds.find(value => value === route.kind)
    if (!kind) notFound()
    return { locale, kind }
}

export async function generateMetadata(props: Props) {
    const { locale, kind } = await resolvePage(props)
    const t = await getTranslations({ locale, namespace: "common" })
    return {
        title: kind === "404" ? t("notFound.title") : t(`errors.${errorKinds[kind]}.title`),
        robots: { index: false, follow: false },
    }
}

export default async function Page(props: Props) {
    const { kind } = await resolvePage(props)
    return <StatusPage kind={kind} />
}
