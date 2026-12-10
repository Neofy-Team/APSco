import BaseButton from "@/components/Ui/BaseButton"
import HeaderAssemblyMotion from "./HeaderAssemblyMotion"
import HeaderCategoriesMenu from "./HeaderCategoriesMenu"
import HeaderGeometricMotion from "./HeaderGeometricMotion"
import HeaderMobileMenu from "./HeaderMobileMenu"
import HeaderShell from "./HeaderShell"
import Image from "next/image"
import Link from "next/link"
import { Boxes, ChevronDown, Info, LayoutGrid, Mail } from "lucide-react"

export default function Header() {

    const Links = [
        { id: 1, title: "Categories", href: "/", hasMenu: true, Icon: LayoutGrid },
        { id: 2, title: "What we do", href: "/", Icon: Boxes },
        { id: 3, title: "About us", href: "/about-us", Icon: Info },
        { id: 4, title: "Contact", href: "/contact-us", Icon: Mail },
    ]

    return (
        <HeaderShell menu={<HeaderCategoriesMenu />} mobileMenu={<HeaderMobileMenu links={Links} />}>
            <HeaderGeometricMotion />

            <div
                className="circuit-obstacle pointer-events-auto flex items-center gap-x-3
                           lg:col-start-1 lg:row-start-1 lg:ms-5 lg:justify-self-start"
            >
                <div className="relative h-[calc(var(--header-bar)*.7)] aspect-[1423/422]">
                    <Image
                        src="/images/APSco.png"
                        alt="APSco"
                        width={1536}
                        height={1024}
                        sizes="160px"
                        priority
                        className="header-logo absolute max-w-none"
                        style={{ width: "107.94%", height: "242.65%", left: "-4.146%", top: "-69.67%" }}
                    />
                </div>

            </div>

            <ul
                className="header-tabs pointer-events-auto hidden items-end gap-x-(--tab-gap)
                           lg:col-start-1 lg:row-start-2 lg:flex lg:self-end"
            >
                {Links.map(link => (
                    <li
                        key={link.id}
                        className={`flex ${link.hasMenu ? "categories-trigger" : ""}`}
                    >
                        <Link
                            href={link.href}
                            className="circuit-target header-tab flex items-center justify-center border
                                       border-primary/25 bg-accent-shades-30 font-bold whitespace-nowrap
                                       text-w rounded-[.2rem] skew-x-(--header-angle)
                                       rtl:-skew-x-(--header-angle) transition-colors duration-300
                                       hover:border-accent hover:bg-accent-shades-20"
                        >
                            <span
                                className="flex items-center gap-x-2 -skew-x-(--header-angle)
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

            <div
                className="pointer-events-auto flex items-center gap-x-5 font-bold max-lg:ms-auto
                           lg:col-start-2 lg:row-start-1 lg:me-5"
            >
                <BaseButton
                    title="View Products"
                    className="circuit-obstacle circuit-target bg-accent-shades-10 text-b p-2 max-md:hidden"
                />

                <p className="circuit-obstacle max-lg:hidden"><span className="text-accent-shades-10">EN</span> / FA</p>
            </div>

        </HeaderShell>
    )
}