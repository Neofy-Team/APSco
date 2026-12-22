"use client"

import { useEffect } from "react"
import type { ReactNode } from "react"
import { ArrowRight, PackagePlus, ShoppingBag } from "lucide-react"
import { useTranslations } from "next-intl"
import BaseButton from "@/components/Ui/BaseButton"
import type { ProductsCatalogMeta } from "@/features/products/products"
import { Link, useRouter } from "@/i18n/navigation"
import type { AppLocale } from "@/i18n/routing"
import type { MenuCategory } from "@/lib/menuCategories"
import { CartCheckoutProvider, useCartCheckout } from "./CartCheckoutContext"
import { validateIranCheckoutInfo } from "./model"
import CartMobileBar from "./components/CartMobileBar"
import CartOrderReceipt from "./components/CartOrderReceipt"
import CartResultBox from "./components/CartResultBox"
import CheckoutStepper from "./components/CheckoutStepper"

function CartEmptyState() {
    const t = useTranslations("cart.empty")
    const { loadSampleCart } = useCartCheckout()

    return (
        <section aria-labelledby="empty-cart-heading"
                 className="glass flex flex-col items-center justify-center gap-y-4
                            bg-primary-10/70 px-4 py-14 text-center md:px-8 md:py-20"
        >
            <span className="grid size-16 place-items-center rounded-full border border-accent/25
                             bg-accent/10 text-accent"
            >
                <ShoppingBag aria-hidden="true" className="size-7" />
            </span>

            <div className="flex max-w-md flex-col gap-y-2">
                <h2 id="empty-cart-heading" className="text-xl font-extrabold text-primary md:text-2xl">
                    {t("title")}
                </h2>
                <p className="text-s leading-relaxed text-primary-80">
                    {t("description")}
                </p>
            </div>

            <div className="mt-2 flex w-full max-w-md flex-col gap-2.5 min-[460px]:flex-row min-[460px]:justify-center">
                <Link
                    href="/products/"
                    className="inline-flex min-h-11 items-center justify-center gap-x-2
                               rounded-sm bg-accent px-5 py-2.5 text-s font-extrabold text-b
                               shadow-[0_12px_28px_-10px_color-mix(in_srgb,var(--accent)_65%,transparent)]
                               transition-colors duration-200 hover:bg-accent-tints-40"
                >
                    <span>{t("browseProducts")}</span>
                    <ArrowRight aria-hidden="true" className="size-4 shrink-0 rtl:rotate-180" />
                </Link>

                <BaseButton
                    type="button"
                    onClick={loadSampleCart}
                    title={t("loadSample")}
                    iconPosition="start"
                    icon={<PackagePlus aria-hidden="true" className="size-4 shrink-0" />}
                    className="inline-flex min-h-11 items-center justify-center gap-x-2 border
                               border-primary/25 bg-primary-20/60 px-4 py-2.5 text-s
                               font-bold text-primary transition-colors duration-200
                               hover:border-accent hover:text-accent"
                />
            </div>
        </section>
    )
}

function CartShellContent({ children }: { children: ReactNode }) {
    const tStepper = useTranslations("cart.stepper")
    const router = useRouter()
    const {
        step,
        region,
        items,
        iranInfo,
        receipt,
    } = useCartCheckout()

    useEffect(() => {
        if (receipt) return

        if (step === "payment" && region === "international") {
            router.replace("/cart/information/")
            return
        }

        if (step === "payment" && items.length > 0) {
            const errors = validateIranCheckoutInfo(iranInfo)
            if (Object.keys(errors).length > 0) {
                router.replace("/cart/information/")
            }
        }
    }, [iranInfo, items.length, receipt, region, router, step])

    const srHeading = step === "cart"
        ? tStepper("cart")
        : step === "information"
            ? (region === "iran" ? tStepper("informationIran") : tStepper("informationIntl"))
            : tStepper("payment")

    return (
        <main className={`mx-auto flex w-full max-w-[100rem] flex-col gap-y-3.5 md:gap-y-4 lg:gap-y-5
                          ${items.length > 0 && !receipt ? "pb-24 md:pb-26 lg:pb-0" : ""}`}
        >
            <h1 className="sr-only">{srHeading}</h1>

            {receipt ? (
                <CartOrderReceipt receipt={receipt} />
            ) : items.length === 0 ? (
                <CartEmptyState />
            ) : (
                <>
                    <div className="grid grid-cols-1 items-start gap-3.5 md:gap-4
                                    lg:grid-cols-[minmax(0,1fr)_21.5rem]
                                    xl:grid-cols-[minmax(0,1fr)_24rem] xl:gap-5"
                    >
                        <div className="flex min-w-0 flex-col gap-y-3.5 md:gap-y-4">
                            <CheckoutStepper />
                            {children}
                        </div>

                        <CartResultBox />
                    </div>

                    <CartMobileBar />
                </>
            )}
        </main>
    )
}

type CartShellProps = {
    categories: MenuCategory[],
    catalogMeta: ProductsCatalogMeta,
    locale: AppLocale,
    children: ReactNode,
}

export default function CartShell({ categories, catalogMeta, locale, children }: CartShellProps) {
    return (
        <CartCheckoutProvider categories={categories} catalogMeta={catalogMeta} locale={locale}>
            <CartShellContent>
                {children}
            </CartShellContent>
        </CartCheckoutProvider>
    )
}
