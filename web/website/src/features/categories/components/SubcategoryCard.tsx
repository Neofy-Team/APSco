import Image from "next/image"
import { ArrowRight, ChevronRight } from "lucide-react"
import { Link } from "@/i18n/navigation"
import type { MenuCategoryItem } from "@/lib/menuCategories"

export type SubcategoryViewMode = "grid" | "list"

type SubcategoryCardProps = {
    item: MenuCategoryItem,
    index: number,
    viewMode: SubcategoryViewMode,
}

function formatNumber(index: number) {
    return String(index + 1).padStart(2, "0")
}

export default function SubcategoryCard({ item, index, viewMode }: SubcategoryCardProps) {
    const number = formatNumber(index)

    if (viewMode === "list") {
        return (
            <li className="min-w-0">
                <article className="h-full min-w-0">
                    <Link
                        href={item.href}
                        className="group/card flex h-full min-w-0 items-center gap-x-2.5
                                   overflow-hidden rounded-sm border border-primary/10
                                   bg-primary-20/50 p-2.5 transition-all duration-300
                                   hover:-translate-y-0.5 hover:border-category/40
                                   hover:bg-primary-20/70 focus-visible:border-category
                                   focus-visible:ring-2 focus-visible:ring-category/25
                                   focus-visible:outline-none min-[420px]:gap-x-3.5
                                   min-[420px]:p-3"
                    >
                        <div className="relative isolate flex size-16 shrink-0 items-center
                                        justify-center overflow-hidden rounded-sm border
                                        border-primary/10 bg-primary-10/60 p-2
                                        min-[420px]:h-18 min-[420px]:w-20 min-[420px]:p-2.5
                                        md:h-20 md:w-24"
                        >
                            <span aria-hidden="true"
                                  className="pointer-events-none absolute inset-x-2 bottom-0.5 -z-10 h-1/2
                                             opacity-45 transition-opacity duration-300
                                             group-hover/card:opacity-75
                                             bg-[radial-gradient(ellipse_at_50%_72%,var(--category)_0%,var(--category-shades-20)_40%,transparent_75%)]"
                            />

                            <div className="relative h-full w-full transition-transform duration-500
                                            ease-out group-hover/card:scale-105"
                            >
                                <Image
                                    src={item.image}
                                    alt={item.imageAlt}
                                    fill
                                    sizes="(min-width: 48rem) 96px, 80px"
                                    className="object-contain"
                                />
                            </div>
                        </div>

                        <div className="min-w-0 flex-1">
                            <span className="block text-xs leading-none font-bold text-category">
                                {number}
                            </span>
                            <h3 className="mt-1 text-s leading-snug font-bold wrap-break-word
                                           text-primary transition-colors duration-200
                                           group-hover/card:text-category min-[420px]:text-m"
                            >
                                {item.title}
                            </h3>
                            <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-primary-70">
                                {item.subtitle}
                            </p>
                        </div>

                        <span aria-hidden="true"
                              className="grid size-7 shrink-0 place-items-center rounded-full border
                                         border-primary/25 bg-primary-10/60 text-category
                                         transition-all duration-300 group-hover/card:border-category
                                         group-hover/card:bg-category group-hover/card:text-b
                                         min-[420px]:size-8"
                        >
                            <ChevronRight
                                className="size-3.5 transition-transform duration-300
                                           group-hover/card:translate-x-0.5 rtl:rotate-180
                                           rtl:group-hover/card:-translate-x-0.5 min-[420px]:size-4"
                            />
                        </span>
                    </Link>
                </article>
            </li>
        )
    }

    return (
        <li className="min-w-0">
            <article className="h-full min-w-0">
                <Link
                    href={item.href}
                    className="group/card flex h-full min-w-0 flex-col overflow-hidden
                               rounded-sm border border-primary/10 bg-primary-20/50
                               p-2.5 transition-all duration-300 hover:-translate-y-0.5
                               hover:border-category/40 hover:bg-primary-20/70
                               focus-visible:border-category focus-visible:ring-2
                               focus-visible:ring-category/25 focus-visible:outline-none
                               min-[420px]:p-3"
                >
                    <div className="relative isolate flex aspect-[16/11] w-full items-center
                                    justify-center overflow-hidden rounded-sm border
                                    border-primary/10 bg-primary-10/60 p-3.5 min-[420px]:p-4"
                    >
                        <span aria-hidden="true"
                              className="absolute top-2.5 start-2.5 z-10 rounded-sm border
                                         border-primary/10 bg-primary-20/70 px-1.5 py-0.5
                                         text-xs leading-none font-bold text-category"
                        >
                            {number}
                        </span>

                        <span aria-hidden="true"
                              className="pointer-events-none absolute inset-x-4 bottom-1 -z-10 h-1/2
                                         opacity-45 transition-opacity duration-300
                                         group-hover/card:opacity-75
                                         bg-[radial-gradient(ellipse_at_50%_70%,var(--category)_0%,var(--category-shades-20)_38%,transparent_74%)]"
                        />

                        <div className="relative h-full w-full transition-transform duration-500
                                        ease-out group-hover/card:scale-105"
                        >
                            <Image
                                src={item.image}
                                alt={item.imageAlt}
                                fill
                                sizes="(min-width: 64rem) 22vw, (min-width: 48rem) 30vw, (min-width: 32.5rem) 45vw, 90vw"
                                className="object-contain"
                            />
                        </div>
                    </div>

                    <div className="mt-3 flex flex-1 items-center justify-between gap-x-3 px-1 pb-0.5">
                        <div className="min-w-0">
                            <h3 className="text-s leading-snug font-bold wrap-break-word
                                           text-primary transition-colors duration-200
                                           group-hover/card:text-category min-[420px]:text-m"
                            >
                                {item.title}
                            </h3>
                            <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-primary-70">
                                {item.subtitle}
                            </p>
                        </div>

                        <span aria-hidden="true"
                              className="grid size-8 shrink-0 place-items-center rounded-full border
                                         border-primary/25 bg-primary-10/60 text-category
                                         transition-all duration-300 group-hover/card:border-category
                                         group-hover/card:bg-category group-hover/card:text-b
                                         min-[420px]:size-9"
                        >
                            <ArrowRight
                                className="size-3.5 transition-transform duration-300
                                           group-hover/card:translate-x-0.5 rtl:rotate-180
                                           rtl:group-hover/card:-translate-x-0.5 min-[420px]:size-4"
                            />
                        </span>
                    </div>
                </Link>
            </article>
        </li>
    )
}
