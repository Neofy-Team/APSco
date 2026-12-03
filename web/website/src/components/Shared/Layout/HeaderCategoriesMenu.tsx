import type { CSSProperties } from "react"
import Link from "next/link"
import { ArrowRight, ChevronRight } from "lucide-react"
import { menuCategories } from "@/lib/menuCategories"
import "./HeaderCategoriesMenu.css"

function formatNumber(index: number) {
    return String(index + 1).padStart(2, "0")
}

export default function HeaderCategoriesMenu() {
    return (
        <div
            className="mega-menu absolute inset-x-0 top-22 hidden pt-2
                       group-data-[scrolled=true]:top-15 lg:block
                       lg:group-data-[scrolled=true]:inset-x-6"
        >
            <div className="mega-surface glass bg-primary-10/95">
                <div className="relative flex min-h-96">
                    <ul className="mega-list w-72 shrink-0 border-e border-primary/10 py-3">
                        {menuCategories.map((category, index) => (
                            <li key={category.id} className="mega-item">
                                <Link
                                    href={category.href}
                                    className="mega-row relative flex items-center justify-between
                                               px-6 py-3.5 text-dm font-bold text-primary-80"
                                    style={{ "--i": index } as CSSProperties}
                                >
                                    <span className="flex items-baseline gap-x-3">
                                        <span className="text-ds text-accent">{formatNumber(index)}</span>
                                        {category.title}
                                    </span>

                                    <ChevronRight aria-hidden="true" className="mega-row-icon size-4 rtl:rotate-180" />
                                </Link>

                                <div className="mega-panel absolute inset-y-0 start-72 end-0 gap-y-4 p-8">
                                    <div className="flex items-end justify-between">
                                        <div>
                                            <p className="text-ds font-bold text-accent">
                                                {category.items.length} products
                                            </p>
                                            <h3 className="text-dxl font-extrabold leading-tight">{category.title}</h3>
                                        </div>

                                        <Link
                                            href={category.href}
                                            className="inline-flex items-center gap-x-1.5 text-dm font-bold
                                                       underline underline-offset-6 transition-colors hover:text-accent"
                                        >
                                            View all
                                            <ArrowRight aria-hidden="true" className="size-[1.15em] rtl:rotate-180" />
                                        </Link>
                                    </div>

                                    <ul className="grid grid-cols-2 gap-x-10">
                                        {category.items.map((item, itemIndex) => (
                                            <li key={item.id}>
                                                <Link
                                                    href={item.href}
                                                    className="mega-link flex items-baseline gap-x-3 border-b
                                                               border-primary/10 py-2.5 transition-colors
                                                               hover:text-accent"
                                                    style={{ "--i": itemIndex } as CSSProperties}
                                                >
                                                    <span className="text-ds font-bold text-accent">
                                                        {formatNumber(itemIndex)}
                                                    </span>

                                                    <span className="flex flex-col">
                                                        <span className="text-dm font-bold">{item.title}</span>
                                                        <span className="text-ds text-primary-70">{item.subtitle}</span>
                                                    </span>
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    )
}
