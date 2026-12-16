import type { ReactNode } from "react"
import AuthShell from "@/features/auth/components/AuthShell"
import { resolveStaticLocale } from "@/i18n/static"

type AuthLayoutProps = {
    children: ReactNode,
    params: Promise<{ locale: string }>,
}

export default async function AuthLayout({ children, params }: AuthLayoutProps) {
    resolveStaticLocale((await params).locale)

    return <AuthShell>{children}</AuthShell>
}
