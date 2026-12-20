"use client"

import { ArrowRight, Heart } from "lucide-react"
import { useTranslations } from "next-intl"
import ProductBox from "@/components/Shared/General/ProductBox"
import { Link } from "@/i18n/navigation"
import { useAccountCatalog } from "./AccountShell"
import { panelClass, primaryButton, secondaryButton } from "./styles"

export default function FavoritesPage() {
    const t = useTranslations("account")
    const { favorites } = useAccountCatalog()

    return (
        <section aria-label={t("nav.favorites")} className={`${panelClass} p-4 md:p-5`}>
            {favorites.length ? (
                <ul className="grid gap-4 min-[540px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                    {favorites.map(product => (
                        <li key={product.id}>
                            <ProductBox product={product} />
                        </li>
                    ))}
                </ul>
            ) : (
                <div className="flex flex-col items-center gap-3 pt-16 text-center">
                    <span className="grid size-18 place-items-center rounded-full border border-accent/25 bg-accent/10 text-accent">
                        <Heart aria-hidden="true" className="size-9" />
                    </span>
                    <h2 className="mt-2 text-xl font-bold">{t("noFavorites")}</h2>
                    <p className="max-w-sm text-s leading-relaxed text-primary-90">{t("favoriteHint")}</p>
                </div>
            )}
            <div className={`mt-6 flex justify-center ${favorites.length ? "" : "pb-16"}`}>
                <Link href="/products/" className={favorites.length ? secondaryButton : primaryButton}>
                    {t("shop")}
                    <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
                </Link>
            </div>
        </section>
    )
}
