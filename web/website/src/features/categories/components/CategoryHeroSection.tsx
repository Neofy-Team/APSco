import Image from "next/image"
import { ChevronRight } from "lucide-react"
import { getTranslations } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import type { MenuCategory } from "@/lib/menuCategories"

type CategoryHeroSectionProps = {
    category: MenuCategory,
    categories: MenuCategory[],
}

export default async function CategoryHeroSection({ category, categories }: CategoryHeroSectionProps) {
    const [tBreadcrumbs, tUi] = await Promise.all([
        getTranslations("common.breadcrumbs"),
        getTranslations("categories.ui"),
    ])

    return (
        <section aria-labelledby="category-page-title"
                 className="glass bg-primary-10/60 px-3.5 pt-4 pb-4 text-primary
                            bg-[radial-gradient(ellipse_at_82%_45%,color-mix(in_srgb,var(--category-shades-20)_32%,transparent),transparent_70%)]
                            rtl:bg-[radial-gradient(ellipse_at_18%_45%,color-mix(in_srgb,var(--category-shades-20)_32%,transparent),transparent_70%)]
                            min-[420px]:px-5 md:px-7 md:pt-6 md:pb-5 lg:px-8"
        >
            <nav aria-label={tBreadcrumbs("ariaLabel")}>
                <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-bold text-primary-70">
                    <li>
                        <Link href="/" className="transition-colors hover:text-category">
                            {tBreadcrumbs("home")}
                        </Link>
                    </li>
                    <li aria-hidden="true">
                        <ChevronRight className="size-3.5 text-primary-60 rtl:rotate-180" />
                    </li>
                    <li>
                        <span>{tBreadcrumbs("categories")}</span>
                    </li>
                    <li aria-hidden="true">
                        <ChevronRight className="size-3.5 text-primary-60 rtl:rotate-180" />
                    </li>
                    <li aria-current="page" className="text-category">
                        {category.title}
                    </li>
                </ol>
            </nav>

            <div className="mt-4 grid grid-cols-1 items-center gap-y-5 md:mt-5 md:gap-y-6
                            lg:grid-cols-[minmax(0,62fr)_minmax(0,38fr)] lg:gap-x-10"
            >
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                        <span className="rounded-sm bg-category px-2 py-0.5 text-xs
                                         leading-tight font-extrabold text-b"
                        >
                            {category.number}
                        </span>
                        <p className="text-s leading-tight font-bold text-category">
                            {category.tagline}
                        </p>
                    </div>

                    <h1 id="category-page-title"
                        className="mt-2.5 text-3xl leading-[1.06] font-extrabold tracking-tight"
                    >
                        {category.title}
                    </h1>

                    <p className="mt-3 max-w-[56ch] text-l leading-relaxed text-primary-80">
                        {category.description}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                        <span className="rounded-sm border border-category/25 bg-category/10
                                         px-3 py-1.5 text-xs font-bold text-category"
                        >
                            {tUi("specializedCount", { count: category.items.length })}
                        </span>

                        <span className="rounded-sm border border-primary/10 bg-primary-20/60
                                         px-3 py-1.5 text-xs font-semibold text-primary-80"
                        >
                            {tUi("directBadge")}
                        </span>
                    </div>
                </div>

                <div className="relative isolate flex aspect-[16/9] w-full min-w-0 items-center
                                justify-center overflow-hidden rounded-sm border
                                border-primary/10 bg-primary-20/50 p-4 min-[420px]:p-5
                                lg:aspect-[16/10]"
                >
                    <span aria-hidden="true"
                          className="pointer-events-none absolute inset-x-6 bottom-2 -z-10 h-3/5 opacity-60
                                     bg-[radial-gradient(ellipse_at_50%_70%,var(--category)_0%,var(--category-shades-20)_38%,transparent_75%)]"
                    />

                    <div className="relative h-full w-full">
                        <Image
                            src={category.image}
                            alt={category.imageAlt}
                            fill
                            priority
                            sizes="(min-width: 64rem) 34vw, 90vw"
                            className="object-contain drop-shadow-[0_18px_28px_color-mix(in_srgb,var(--b)_55%,transparent)]"
                        />
                    </div>
                </div>
            </div>

            <nav aria-label={tUi("categoriesNavAria")}
                 className="mt-5 border-t border-primary/10 pt-4 md:mt-6"
            >
                <ul className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-2
                               md:grid-cols-3 xl:grid-cols-6"
                >
                    {categories.map(item => {
                        const isActive = item.id === category.id
                        const pillStateClass = isActive
                            ? "border-category bg-category font-extrabold text-b shadow-[0_10px_24px_-10px_color-mix(in_srgb,var(--category)_65%,transparent)]"
                            : "border-primary/10 bg-primary-20/50 font-bold text-primary-80 hover:border-category/40 hover:bg-primary-20/70 hover:text-primary"

                        return (
                            <li key={item.id} className="min-w-0">
                                <Link
                                    href={item.href}
                                    aria-current={isActive ? "page" : undefined}
                                    className={`flex h-full min-w-0 items-center gap-x-2 rounded-[.2rem]
                                                border px-3 py-2 text-xs leading-snug
                                                transition-colors duration-200 ${pillStateClass}`}
                                >
                                    <span className={`shrink-0 ${isActive ? "text-b" : "text-category"}`}>
                                        {item.number}
                                    </span>
                                    <span className="min-w-0 wrap-break-word">
                                        {item.title}
                                    </span>
                                </Link>
                            </li>
                        )
                    })}
                </ul>
            </nav>
        </section>
    )
}
