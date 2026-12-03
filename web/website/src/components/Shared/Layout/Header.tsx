import BaseButton from "@/components/Ui/BaseButton"
import HeaderCategoriesMenu from "./HeaderCategoriesMenu"
import HeaderGeometricMotion from "./HeaderGeometricMotion"
import HeaderMobileMenu from "./HeaderMobileMenu"
import HeaderShell from "./HeaderShell"
import Link from "next/link"
import { ChevronDown } from "lucide-react"

export default function Header() {

    const Links = [
        { id: 1, title: "Categories", href: "/", hasMenu: true },
        { id: 2, title: "What we do", href: "/" },
        { id: 3, title: "About us", href: "/about-us" },
        { id: 4, title: "Contact", href: "/contact-us" },
    ]

    return (
        <HeaderShell menu={<HeaderCategoriesMenu />} mobileMenu={<HeaderMobileMenu links={Links} />}>
            <HeaderGeometricMotion />

            <div className="flex items-center gap-x-2">
                <span className="w-5 h-5 bg-accent rounded-[.2rem]" />

                <h2 className="font-extrabold text-d2xl transition-[font-size] duration-500 group-data-[scrolled=true]:text-dxl">APSco</h2>
                <h4>COMPANY</h4>
            </div>


            <ul className="hidden items-center justify-center gap-x-8 flex-1 self-stretch lg:flex">
                {Links.map(link => (
                    <li
                        key={link.id}
                        className={`flex items-center self-stretch ${link.hasMenu ? "categories-trigger" : ""}`}
                    >
                        <Link
                            href={link.href}
                            className="font-bold transition-colors duration-300 bg-accent-shades-10 text-b
                                       hover:border-accent hover:bg-accent-shades-20 hover:text-w
                                       lg:-skew-x-12 lg:rounded-[.2rem] lg:border lg:border-primary/25
                                       lg:px-5 lg:py-1.5"
                        >
                            <span className="flex items-center gap-x-1.5 lg:skew-x-12">
                                {link.title}
                                {link.hasMenu && (
                                    <ChevronDown
                                        aria-hidden="true"
                                        className="hidden size-4 transition-transform duration-500 lg:block"
                                    />
                                )}
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>

            <div className="flex items-center gap-x-5 font-bold max-lg:ms-auto">
                <BaseButton title="View Products" className="bg-accent-shades-10 text-b p-2 max-md:hidden"/>

                <p className="max-lg:hidden"><span className="text-accent-shades-10">EN</span> / FA</p>
            </div>

        </HeaderShell>
    )
}
