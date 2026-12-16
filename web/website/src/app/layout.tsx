import type { ReactNode } from "react"
import "./globals.css"
import "lenis/dist/lenis.css"

export default function RootLayout({ children }: { children: ReactNode }) {
    return children
}
