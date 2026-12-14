import type { CSSProperties } from "react"
import Link from "next/link"
import { ArrowRight, ChevronDown } from "lucide-react"
import BaseButton from "@/components/Ui/BaseButton"
import { MEGA_MENU_PREVIEW_COUNT, menuCategories } from "@/lib/menuCategories"
import "./HeaderMobileMenu.css"

type HeaderMobileMenuProps = {
    links: { id: number, title: string, href: string, hasMenu?: boolean }[],
}

function formatNumber(index: number) {
    return String(index + 1).padStart(2, "0")
}

export default function HeaderMobileMenu({ links }: HeaderMobileMenuProps) {
    return (
        <div id="mobile-menu"
             className="mobile-menu absolute inset-x-3 top-16 pt-2
                        group-data-[scrolled=true]:top-13 md:inset-x-5 lg:hidden"
        >
            <div className="glass bg-primary-10/95">
                <nav data-lenis-prevent
                     className="max-h-[calc(100dvh-7rem)] overflow-y-auto overscroll-contain p-3 md:p-5"
                >
                    <ul className="flex flex-col">
                        {links.map((link, index) => (
                            <li key={link.id}
                                className="mobile-row border-b border-primary/10 last:border-b-0"
                                style={{ "--i": index } as CSSProperties}
                            >
                                {link.hasMenu ? (
                                    <details className="group/menu">
                                        <summary className="mobile-summary flex cursor-pointer items-center
                                                            justify-between py-4 text-m font-bold"
                                        >
                                            {link.title}

                                            <ChevronDown
                                                aria-hidden="true"
                                                className="size-5 transition-transform duration-300
                                                           group-open/menu:rotate-180"
                                            />
                                        </summary>

                                        <ul className="flex flex-col gap-y-1 pb-3">
                                            {menuCategories.map((category, categoryIndex) => {
                                                const previewItems = category.items.slice(0, MEGA_MENU_PREVIEW_COUNT)

                                                return (
                                                    <li key={category.id}>
                                                        <details name="mobile-category"
                                                                 className="group/category rounded-[.2rem]
                                                                            transition-colors duration-300
                                                                            open:bg-accent/10"
                                                        >
                                                            <summary className="mobile-summary flex cursor-pointer items-center
                                                                                justify-between gap-x-3 px-3 py-3 font-bold
                                                                                text-primary-80 group-open/category:text-accent"
                                                            >
                                                                <span className="flex items-baseline gap-x-3">
                                                                    <span className="text-xs text-accent">
                                                                        {formatNumber(categoryIndex)}
                                                                    </span>
                                                                    {category.title}
                                                                </span>

                                                                <ChevronDown
                                                                    aria-hidden="true"
                                                                    className="size-4 transition-transform duration-300
                                                                               group-open/category:rotate-180"
                                                                />
                                                            </summary>

                                                            <div className="px-3 pb-3">
                                                                <ul className="grid gap-x-8 md:grid-cols-2">
                                                                    {previewItems.map(item => (
                                                                        <li key={item.id}>
                                                                            <Link
                                                                                href={item.href}
                                                                                className="flex flex-col border-b border-primary/10
                                                                                           py-2.5 transition-colors hover:text-accent"
                                                                            >
                                                                                <span className="text-m font-bold">{item.title}</span>
                                                                                <span className="text-xs text-primary-70">{item.subtitle}</span>
                                                                            </Link>
                                                                        </li>
                                                                    ))}
                                                                </ul>

                                                                <Link
                                                                    href={category.href}
                                                                    className="mt-3 inline-flex w-full items-center justify-center
                                                                               gap-x-2 rounded-[.2rem] bg-accent px-4 py-2 text-xs
                                                                               font-extrabold text-b transition-colors duration-200
                                                                               hover:bg-accent-tints-40"
                                                                >
                                                                    View more
                                                                    <ArrowRight aria-hidden="true" className="size-3.5 rtl:rotate-180" />
                                                                </Link>
                                                            </div>
                                                        </details>
                                                    </li>
                                                )
                                            })}
                                        </ul>
                                    </details>
                                ) : (
                                    <Link
                                        href={link.href}
                                        className="block py-4 text-m font-bold transition-colors hover:text-accent"
                                    >
                                        {link.title}
                                    </Link>
                                )}
                            </li>
                        ))}
                    </ul>

                    <div className="mt-3 flex items-center justify-between gap-x-4 border-t border-primary/10 pt-4
                                    md:justify-end"
                    >
                        <BaseButton title="View Products" className="bg-accent-shades-10 text-b p-2.5 font-bold md:hidden" />

                        <p className="font-bold"><span className="text-accent-shades-10">EN</span> / FA</p>
                    </div>
                </nav>
            </div>
        </div>
    )
}
