import type { ReactNode } from "react"
import Header from "@/components/Shared/Layout/Header"
import Footer from "@/components/Shared/Layout/Footer"
import SmoothScroll from "@/components/Shared/General/SmoothScroll"

export default function MainLayout({ children }: { children: ReactNode }) {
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
