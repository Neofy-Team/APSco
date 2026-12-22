"use client"

import { ShoppingBag } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { formatCartNumber } from "@/features/cart/model"
import { useCartTotalCount } from "@/features/cart/store"
import { Link } from "@/i18n/navigation"
import type { AppLocale } from "@/i18n/routing"

export default function HeaderCartButton() {
    const t = useTranslations("layout.header")
    const locale = useLocale() as AppLocale
    const count = useCartTotalCount()
    const formattedCount = formatCartNumber(count, locale)
    const label = count > 0
        ? t("cartWithCount", { count: formattedCount })
        : t("cart")

    return (
        <Link
            href="/cart/"
            title={label}
            aria-label={label}
            className="circuit-obstacle circuit-target relative grid size-8.5 place-items-center
                       rounded-sm border border-primary/25 bg-primary-10/50 text-primary
                       transition-colors hover:border-accent hover:text-accent
                       focus-visible:ring-2 focus-visible:ring-accent md:size-9 lg:size-10"
        >
            <ShoppingBag aria-hidden="true" className="size-4.5 lg:size-5" />

            {count > 0 && (
                <span aria-hidden="true"
                      className="pointer-events-none absolute -top-1.5 -end-1.5 grid h-4.5 min-w-4.5
                                 place-items-center rounded-full bg-accent px-1 text-[10px]
                                 leading-none font-extrabold text-b tabular-nums
                                 shadow-[0_4px_12px_color-mix(in_srgb,var(--accent)_65%,transparent)]"
                >
                    {count > 99 ? "99+" : formattedCount}
                </span>
            )}
        </Link>
    )
}
