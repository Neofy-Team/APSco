import type { CSSProperties } from "react"
import { ArrowRight, ChevronDown } from "lucide-react"
import { useTranslations } from "next-intl"
import LanguageSwitcher from "@/components/Shared/General/LanguageSwitcher"
import { Link } from "@/i18n/navigation"
import { MEGA_MENU_PREVIEW_COUNT } from "@/lib/menuCategories"
import type { MenuCategory } from "@/lib/menuCategories"
import "./HeaderMobileMenu.css"

type HeaderMobileMenuProps = {
    links: { id: number, title: string, href: string, hasMenu?: boolean }[],
    categories: MenuCategory[],
}

function formatNumber(index: number) {
    return String(index + 1).padStart(2, "0")
}

export default function HeaderMobileMenu({ links, categories }: HeaderMobileMenuProps) {
    const t = useTranslations("layout.header")
    const tLang = useTranslations("common.languageSwitcher")

    return (
        <div id="mobile-menu"
             className="mobile-menu absolute inset-x-3 top-14 pt-2
                        group-data-[scrolled=true]:top-12 md:inset-x-5 md:top-15
                        md:group-data-[scrolled=true]:top-13 lg:hidden"
        >
            <div className="glass overflow-visible! bg-primary-10/95">
                <nav data-lenis-prevent
                     className="max-h-[calc(100dvh-10rem)] overflow-y-auto overscroll-contain p-3
                                md:max-h-[calc(100dvh-6.5rem)] md:p-5"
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
                                                            justify-between py-3.5 text-s font-bold md:py-4 md:text-m"
                                        >
                                            {link.title}

                                            <ChevronDown
                                                aria-hidden="true"
                                                className="size-4.5 transition-transform duration-300
                                                           group-open/menu:rotate-180 md:size-5"
                                            />
                                        </summary>

                                        <ul className="flex flex-col gap-y-1 pb-3">
                                            {categories.map((category, categoryIndex) => {
                                                const previewItems = category.items.slice(0, MEGA_MENU_PREVIEW_COUNT)

                                                return (
                                                    <li key={category.id}>
                                                        <details name="mobile-category"
                                                                 className="group/category rounded-[.2rem]
                                                                            transition-colors duration-300
                                                                            open:bg-accent/10"
                                                        >
                                                            <summary className="mobile-summary flex cursor-pointer items-center
                                                                                justify-between gap-x-3 px-3 py-2.5 text-s
                                                                                font-bold text-primary-80
                                                                                group-open/category:text-accent md:py-3"
                                                            >
                                                                <span className="flex items-baseline gap-x-2.5">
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
                                                                                <span className="text-s font-bold md:text-m">{item.title}</span>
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
                                                                    {t("megaMenu.viewMore")}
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
                                        className="block py-3.5 text-s font-bold transition-colors hover:text-accent
                                                   md:py-4 md:text-m"
                                    >
                                        {link.title}
                                    </Link>
                                )}
                            </li>
                        ))}
                    </ul>
                </nav>

                <div className="flex items-center justify-between gap-x-3 border-t border-primary/10
                                px-3 py-3 md:hidden"
                >
                    <span className="text-xs font-bold text-primary-80">
                        {tLang("label")}
                    </span>

                    <LanguageSwitcher
                        placement="top"
                        align="end"
                        showFullLabel
                    />
                </div>
            </div>
        </div>
    )
}
