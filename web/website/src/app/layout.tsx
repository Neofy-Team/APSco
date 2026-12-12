import type { Metadata } from "next"
import type { ReactNode } from "react"
import "./globals.css"
import "lenis/dist/lenis.css"

export const metadata: Metadata = {
    title: "APSco",
    description: "website",
}

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        <html lang="en">
            <body className="min-h-dvh">
                {children}
            </body>
        </html>
    )
}
