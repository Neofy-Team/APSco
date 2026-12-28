"use client"

import { useEffect, useState } from "react"
import type { MouseEvent, PointerEvent, ReactNode } from "react"
import { useLenis } from "lenis/react"
import { useTranslations } from "next-intl"
import useScrolled from "@/hooks/useScrolled"
import HeaderMenuIcon from "./HeaderMenuIcon"
import "./HeaderShell.css"

type HeaderShellProps = {
    children: ReactNode,
    menu?: ReactNode,
    mobileMenu?: ReactNode,
}

export default function HeaderShell({ children, menu, mobileMenu }: HeaderShellProps) {
    const t = useTranslations("layout.header")
    const scrolled = useScrolled(24)
    const [open, setOpen] = useState(false)
    const [megaDismissed, setMegaDismissed] = useState(false)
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

    const handleSectionClick = (event: MouseEvent<HTMLElement>) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

        const link = (event.target as Element).closest("a")
        if (link?.hash !== "#our-products") return

        const section = document.getElementById("our-products")
        if (!section) return

        event.preventDefault()
        setOpen(false)
        section.focus({ preventScroll: true })

        const immediate = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        if (lenis) {
            if (open) lenis.start()
            lenis.scrollTo(section, { immediate, duration: 0.9 })
        } else {
            section.scrollIntoView({ behavior: immediate ? "instant" : "smooth" })
        }
    }

    const handleMegaMenuClick = (event: MouseEvent<HTMLDivElement>) => {
        if ((event.target as HTMLElement).closest("a")) {
            setMegaDismissed(true)
            if (document.activeElement instanceof HTMLElement) {
                document.activeElement.blur()
            }
        }
    }

    const handleHeaderPointerOver = (event: PointerEvent<HTMLElement>) => {
        if (megaDismissed && (event.target as HTMLElement).closest(".categories-trigger")) {
            setMegaDismissed(false)
        }
    }

    const handleMobileMenuClick = (event: MouseEvent<HTMLDivElement>) => {
        if ((event.target as HTMLElement).closest("a")) setOpen(false)
    }

    return (
        <header data-scrolled={scrolled}
                data-menu-open={open}
                data-mega-dismissed={megaDismissed || undefined}
                onClickCapture={handleSectionClick}
                onPointerOver={handleHeaderPointerOver}
                onPointerLeave={() => {
                    if (megaDismissed) setMegaDismissed(false)
                }}
                className="header-shell group pointer-events-none sticky top-0 z-50 -mx-3 -mt-3 h-(--header-h-full) md:-mx-5 md:-mt-5"
        >
            <div className="pointer-events-none relative isolate flex h-(--header-h) items-center justify-between px-3 md:px-5 lg:grid lg:grid-cols-[1fr_auto] lg:grid-rows-[var(--header-bar)_var(--header-notch)] lg:px-0">
                <span aria-hidden="true" className="header-edge pointer-events-none absolute inset-0 -z-30" />

                <span aria-hidden="true"
                      className="header-glass pointer-events-auto absolute inset-0 -z-20 bg-primary-10/60 backdrop-blur-3xl backdrop-saturate-150 transition-colors duration-500 group-data-[scrolled=true]:bg-primary-10/80"
                />

                <button type="button"
                        aria-label={open ? t("closeMenu") : t("openMenu")}
                        aria-expanded={open}
                        aria-controls="mobile-menu"
                        onClick={() => setOpen(current => !current)}
                        className="circuit-obstacle circuit-target pointer-events-auto me-2.5 grid h-8.5 w-9.5 shrink-0 cursor-pointer place-items-center rounded-[.2rem] border border-primary/25 bg-accent-shades-10 text-b transition-colors duration-300 hover:border-accent hover:bg-accent-shades-20 hover:text-w group-data-[menu-open=true]:border-accent group-data-[menu-open=true]:bg-accent-shades-20 group-data-[menu-open=true]:text-w md:me-3.5 md:h-9 md:w-10 lg:hidden"
                >
                    <HeaderMenuIcon />
                </button>

                {children}
            </div>

            <div aria-hidden="true"
                 onClick={() => setOpen(false)}
                 className="pointer-events-auto invisible fixed inset-0 -z-10 bg-bg/60 opacity-0 backdrop-blur-sm transition-[opacity,visibility] duration-300 group-data-[menu-open=true]:visible group-data-[menu-open=true]:opacity-100 lg:hidden"
            />

            <div className="contents" onClick={handleMegaMenuClick}>
                {menu}
            </div>

            <div className="contents" onClick={handleMobileMenuClick}>
                {mobileMenu}
            </div>
        </header>
    )
}
