"use client"

import { Plus } from "lucide-react"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { useCartCheckout } from "./CartCheckoutContext"
import CartProductBox from "./components/CartProductBox"

export default function CartPage() {
    const t = useTranslations("cart.items")
    const { items } = useCartCheckout()

    return (
        <section aria-labelledby="cart-items-heading"
                 className="glass flex min-w-0 flex-col gap-y-4 bg-primary-10/70 p-3.5
                            min-[420px]:p-4 md:p-5"
        >
            <div className="flex items-center justify-between gap-x-2 border-b
                            border-primary/15 pb-3.5"
            >
                <h2 id="cart-items-heading"
                    className="min-w-0 truncate text-s font-extrabold text-primary
                               min-[400px]:text-m md:text-l"
                >
                    {t("sectionTitle")}
                </h2>

                <Link
                    href="/products/"
                    className="inline-flex shrink-0 items-center gap-x-1 rounded-sm border
                               border-primary/25 bg-primary-20/50 px-2.5 py-1.5 text-xs
                               font-bold whitespace-nowrap text-accent transition-colors
                               duration-200 hover:border-accent hover:bg-accent/10
                               md:gap-x-1.5 md:px-3"
                >
                    <Plus aria-hidden="true" className="size-3.5 shrink-0" />
                    <span>{t("continueShopping")}</span>
                </Link>
            </div>

            <ul className="flex flex-col gap-y-3 md:gap-y-3.5">
                {items.map(item => (
                    <li key={item.lineId} className="min-w-0">
                        <CartProductBox item={item} />
                    </li>
                ))}
            </ul>
        </section>
    )
}
