import { Boxes, ChevronDown, Info, LayoutGrid, Mail, UserRound } from "lucide-react"
import { useTranslations } from "next-intl"
import LanguageSwitcher from "@/components/Shared/General/LanguageSwitcher"
import { Link } from "@/i18n/navigation"
import { buildMenuCategories } from "@/lib/menuCategories"
import HeaderAssemblyMotion from "./HeaderAssemblyMotion"
import HeaderCategoriesMenu from "./HeaderCategoriesMenu"
import HeaderGeometricMotion from "./HeaderGeometricMotion"
import HeaderLogo from "./HeaderLogo"
import HeaderMobileMenu from "./HeaderMobileMenu"
import HeaderShell from "./HeaderShell"

export default function Header() {
    const t = useTranslations("layout.header")
    const categories = buildMenuCategories(useTranslations("categories"))

    const links = [
        { id: 1, title: t("nav.categories"), href: "/", hasMenu: true, Icon: LayoutGrid },
        { id: 2, title: t("nav.whatWeDo"), href: "/#our-products", Icon: Boxes },
        { id: 3, title: t("nav.aboutUs"), href: "/about-us", Icon: Info },
        { id: 4, title: t("nav.contact"), href: "/contact-us", Icon: Mail },
    ]

    return (
        <HeaderShell
            menu={<HeaderCategoriesMenu categories={categories} />}
            mobileMenu={<HeaderMobileMenu links={links} categories={categories} />}
        >
            <HeaderGeometricMotion />

            <div className="circuit-obstacle pointer-events-auto flex items-center
                            lg:col-start-1 lg:row-start-1 lg:ms-5 lg:justify-self-start"
            >
                <Link
                    href="/"
                    aria-label={t("logoAlt")}
                    className="inline-flex items-center rounded-[.2rem] py-0.5 transition-opacity
                               duration-200 hover:opacity-90 focus-visible:ring-2
                               focus-visible:ring-accent/25 focus-visible:outline-none"
                >
                    <HeaderLogo className="h-6.5 w-auto md:h-7.5 lg:h-9" />
                </Link>
            </div>

            <ul className="header-tabs pointer-events-auto hidden items-end gap-x-(--tab-gap)
                           lg:col-start-1 lg:row-start-2 lg:flex lg:self-end"
            >
                {links.map(link => (
                    <li key={link.id}
                        className={`flex ${link.hasMenu ? "categories-trigger" : ""}`}
                    >
                        <Link
                            href={link.href}
                            className="circuit-target header-tab flex items-center justify-center border
                                       border-primary/25 bg-accent-shades-30 text-s font-bold
                                       whitespace-nowrap text-w rounded-[.2rem] skew-x-(--header-angle)
                                       rtl:-skew-x-(--header-angle) transition-colors duration-300
                                       hover:border-accent hover:bg-accent-shades-20"
                        >
                            <span className="flex items-center gap-x-2 -skew-x-(--header-angle)
                                             rtl:skew-x-(--header-angle)"
                            >
                                <link.Icon aria-hidden="true" className="size-[1.1em] max-xl:hidden" />
                                {link.title}
                                {link.hasMenu && (
                                    <ChevronDown
                                        aria-hidden="true"
                                        className="categories-chevron size-4 transition-transform duration-500"
                                    />
                                )}
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>

            <HeaderAssemblyMotion />

            <div className="pointer-events-auto flex items-center gap-x-2 font-bold max-lg:ms-auto
                            md:gap-x-2.5 lg:col-start-2 lg:row-start-1 lg:me-5 lg:gap-x-3.5"
            >
                <Link
                    href="/products"
                    className="circuit-obstacle circuit-target inline-flex items-center justify-center
                               rounded-[.2rem] bg-accent-shades-10 text-b transition-colors
                               duration-200 hover:bg-accent max-md:hidden md:h-9 md:px-2.5
                               md:text-xs lg:h-10 lg:px-3.5 lg:text-s"
                >
                    {t("viewProducts")}
                </Link>

                <Link
                    href="/account/"
                    title={t("account")}
                    aria-label={t("account")}
                    className="circuit-obstacle circuit-target grid size-8.5 place-items-center rounded-sm
                               border border-primary/25 bg-primary-10/50 text-primary transition-colors
                               hover:border-accent hover:text-accent focus-visible:ring-2
                               focus-visible:ring-accent md:size-9 lg:size-10"
                >
                    <UserRound aria-hidden="true" className="size-4.5 lg:size-5" />
                </Link>

                <LanguageSwitcher
                    placement="bottom"
                    align="end"
                    showFullLabelOnDesktop
                    className="circuit-obstacle"
                />
            </div>
        </HeaderShell>
    )
}
