import type { ReactNode } from "react"
import SmoothScroll from "@/components/Shared/General/SmoothScroll"
import Footer from "@/components/Shared/Layout/Footer"
import Header from "@/components/Shared/Layout/Header"
import { resolveStaticLocale } from "@/i18n/static"

type MainLayoutProps = {
    children: ReactNode,
    params: Promise<{ locale: string }>,
}

export default async function MainLayout({ children, params }: MainLayoutProps) {
    resolveStaticLocale((await params).locale)

    return (
        <div className="flex min-h-screen flex-col gap-y-3 p-3 md:gap-y-4 md:p-5 lg:px-5">
            <SmoothScroll />
            <Header />
            <div className="flex-1">
                {children}
            </div>
            <Footer />
        </div>
    )
}
