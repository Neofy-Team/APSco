import type { CSSProperties } from "react"
import { ArrowRight, ChevronRight } from "lucide-react"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { MEGA_MENU_PREVIEW_COUNT } from "@/lib/menuCategories"
import type { MenuCategory } from "@/lib/menuCategories"
import "./HeaderCategoriesMenu.css"

type HeaderCategoriesMenuProps = {
    categories: MenuCategory[],
}

function formatNumber(index: number) {
    return String(index + 1).padStart(2, "0")
}

export default function HeaderCategoriesMenu({ categories }: HeaderCategoriesMenuProps) {
    const t = useTranslations("layout.header.megaMenu")

    return (
        <div className="mega-menu absolute inset-x-5 top-(--header-h) hidden pt-2 lg:block">
            <div className="mega-surface glass bg-primary-10/95">
                <div className="relative flex min-h-96">
                    <ul className="mega-list w-72 shrink-0 border-e border-primary/10 py-3">
                        {categories.map((category, index) => {
                            const previewItems = category.items.slice(0, MEGA_MENU_PREVIEW_COUNT)

                            return (
                                <li key={category.id} className="mega-item">
                                    <Link
                                        href={category.href}
                                        className="mega-row relative flex items-center justify-between
                                                   px-6 py-3.5 text-m font-bold text-primary-80"
                                        style={{ "--i": index } as CSSProperties}
                                    >
                                        <span className="flex items-baseline gap-x-3">
                                            <span className="text-xs text-accent">{formatNumber(index)}</span>
                                            {category.title}
                                        </span>

                                        <ChevronRight aria-hidden="true" className="mega-row-icon size-4 rtl:rotate-180" />
                                    </Link>

                                    <div className="mega-panel absolute inset-y-0 start-72 end-0 gap-y-4 p-8">
                                        <div>
                                            <p className="text-xs font-bold text-accent">
                                                {t("subcategoriesCount", { count: category.items.length })}
                                            </p>
                                            <h3 className="text-xl leading-tight font-extrabold">
                                                {category.title}
                                            </h3>
                                        </div>

                                        <ul className="grid grid-cols-2 gap-x-10">
                                            {previewItems.map((item, itemIndex) => (
                                                <li key={item.id} className="nth-last-[-n+2]:[&>a]:border-b-0">
                                                    <Link
                                                        href={item.href}
                                                        className="mega-link flex items-baseline gap-x-3 border-b
                                                                   border-primary/10 py-2.5 transition-colors
                                                                   hover:text-accent"
                                                        style={{ "--i": itemIndex } as CSSProperties}
                                                    >
                                                        <span className="text-xs font-bold text-accent">
                                                            {formatNumber(itemIndex)}
                                                        </span>

                                                        <span className="flex flex-col">
                                                            <span className="text-m font-bold">{item.title}</span>
                                                            <span className="text-xs text-primary-70">{item.subtitle}</span>
                                                        </span>
                                                    </Link>
                                                </li>
                                            ))}
                                        </ul>

                                        <div className="mt-auto flex items-center justify-between gap-x-4 border-t
                                                        border-primary/10 pt-3.5"
                                        >
                                            <p className="text-xs text-primary-70">
                                                {t("showingSubcategories", {
                                                    shown: previewItems.length,
                                                    total: category.items.length,
                                                })}
                                            </p>

                                            <Link
                                                href={category.href}
                                                className="group/more inline-flex items-center gap-x-2 rounded-[.2rem]
                                                           bg-accent px-4 py-2 text-xs font-extrabold text-b
                                                           transition-colors duration-200 hover:bg-accent-tints-40"
                                            >
                                                {t("viewMore")}
                                                <ArrowRight
                                                    aria-hidden="true"
                                                    className="size-3.5 transition-transform duration-200
                                                               group-hover/more:translate-x-0.5 rtl:rotate-180
                                                               rtl:group-hover/more:-translate-x-0.5"
                                                />
                                            </Link>
                                        </div>
                                    </div>
                                </li>
                            )
                        })}
                    </ul>
                </div>
            </div>
        </div>
    )
}
