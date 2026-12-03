"use client"

import { useEffect, useState } from "react"
import type { MouseEvent, ReactNode } from "react"
import { useLenis } from "lenis/react"
import useScrolled from "@/hooks/useScrolled"

type HeaderShellProps = {
    children: ReactNode,
    menu?: ReactNode,
    mobileMenu?: ReactNode,
}

export default function HeaderShell({ children, menu, mobileMenu }: HeaderShellProps) {
    const scrolled = useScrolled(24)
    const [open, setOpen] = useState(false)
    const lenis = useLenis()

    useEffect(() => {
        if (!open) return

        const query = window.matchMedia("(min-width: 1024px)")

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") setOpen(false)
        }

        const handleQueryChange = (event: MediaQueryListEvent) => {
            if (event.matches) setOpen(false)
        }

        lenis?.stop()
        window.addEventListener("keydown", handleKeyDown)
        query.addEventListener("change", handleQueryChange)

        return () => {
            lenis?.start()
            window.removeEventListener("keydown", handleKeyDown)
            query.removeEventListener("change", handleQueryChange)
        }
    }, [open, lenis])

    const handleMobileMenuClick = (event: MouseEvent<HTMLDivElement>) => {
        if ((event.target as HTMLElement).closest("a")) setOpen(false)
    }

    return (
        <header
            data-scrolled={scrolled}
            data-menu-open={open}
            className="group pointer-events-none sticky top-3 z-50 h-16 md:top-5 lg:h-22"
        >
            <div
                className="glass pointer-events-auto relative isolate flex h-16 items-center justify-between bg-primary-10/60 px-5 transition-[height,margin,background-color] duration-500 ease-out group-data-[scrolled=true]:mx-2 group-data-[scrolled=true]:h-13 group-data-[scrolled=true]:bg-primary-10/80 lg:h-22 lg:group-data-[scrolled=true]:mx-6 lg:group-data-[scrolled=true]:h-15"
            >
                {children}

                <button
                    type="button"
                    aria-label={open ? "Close menu" : "Open menu"}
                    aria-expanded={open}
                    aria-controls="mobile-menu"
                    onClick={() => setOpen(current => !current)}
                    className="ms-3 grid size-10 shrink-0 cursor-pointer place-items-center rounded-[.2rem] border border-primary/25 bg-accent-shades-10 text-b transition-colors duration-300 hover:border-accent hover:bg-accent-shades-20 hover:text-w lg:hidden"
                >
                    <span aria-hidden="true" className="relative block h-3.5 w-5">
                        <span className="absolute inset-x-0 top-0 h-0.5 rounded-full bg-current transition-[top,rotate] duration-300 group-data-[menu-open=true]:top-1.5 group-data-[menu-open=true]:rotate-45" />
                        <span className="absolute inset-x-0 top-1.5 h-0.5 rounded-full bg-current transition-opacity duration-200 group-data-[menu-open=true]:opacity-0" />
                        <span className="absolute inset-x-0 top-3 h-0.5 rounded-full bg-current transition-[top,rotate] duration-300 group-data-[menu-open=true]:top-1.5 group-data-[menu-open=true]:-rotate-45" />
                    </span>
                </button>
            </div>

            <div
                aria-hidden="true"
                onClick={() => setOpen(false)}
                className="pointer-events-auto invisible fixed inset-0 -z-10 bg-bg/60 opacity-0 backdrop-blur-sm transition-[opacity,visibility] duration-300 group-data-[menu-open=true]:visible group-data-[menu-open=true]:opacity-100 lg:hidden"
            />

            {menu}

            <div className="contents" onClick={handleMobileMenuClick}>
                {mobileMenu}
            </div>
        </header>
    )
}
