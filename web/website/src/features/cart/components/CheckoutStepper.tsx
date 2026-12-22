"use client"

import { Fragment } from "react"
import { Check, CreditCard, FileText, ShoppingBag, UserRoundCheck } from "lucide-react"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { useCartCheckout, type CheckoutStepKey } from "../CartCheckoutContext"

type StepDescriptor = {
    key: CheckoutStepKey,
    href: string,
    label: string,
    Icon: typeof ShoppingBag,
}

export default function CheckoutStepper() {
    const t = useTranslations("cart.stepper")
    const { step, region } = useCartCheckout()

    const steps: StepDescriptor[] = region === "iran"
        ? [
            { key: "cart", href: "/cart/", label: t("cart"), Icon: ShoppingBag },
            { key: "information", href: "/cart/information/", label: t("informationIran"), Icon: UserRoundCheck },
            { key: "payment", href: "/cart/payment/", label: t("payment"), Icon: CreditCard },
        ]
        : [
            { key: "cart", href: "/cart/", label: t("cart"), Icon: ShoppingBag },
            { key: "information", href: "/cart/information/", label: t("informationIntl"), Icon: FileText },
        ]

    const activeIndex = Math.max(0, steps.findIndex(item => item.key === step))

    return (
        <nav aria-label={t("ariaLabel")}
             className="glass bg-primary-10/70 px-3.5 py-3 md:px-6 md:py-3.5"
        >
            <ol className="flex w-full items-start justify-between gap-x-2 md:gap-x-3">
                {steps.map((item, index) => {
                    const isActive = index === activeIndex
                    const isDone = index < activeIndex

                    const circleContent = (
                        <span className={`grid size-8 shrink-0 place-items-center rounded-full border
                                          transition-all duration-200 md:size-8.5
                                          ${isActive
                                              ? "border-accent bg-primary-20/70 text-accent ring-2 ring-accent/25"
                                              : isDone
                                                  ? "border-accent/40 bg-accent/10 text-accent group-hover/step:border-accent"
                                                  : "border-primary/25 bg-primary-20/50 text-primary-70"
                                          }`}
                        >
                            {isDone ? (
                                <Check aria-hidden="true" className="size-3.5 stroke-[2.5] md:size-4" />
                            ) : (
                                <item.Icon aria-hidden="true" className="size-3.5 md:size-4" />
                            )}
                        </span>
                    )

                    const textContent = (
                        <span className={`text-center text-xs leading-snug font-bold wrap-break-word
                                          ${isActive
                                              ? "text-primary"
                                              : isDone
                                                  ? "text-primary-90 group-hover/step:text-accent"
                                                  : "text-primary-70"
                                          }`}
                        >
                            {item.label}
                        </span>
                    )

                    return (
                        <Fragment key={item.key}>
                            <li aria-current={isActive ? "step" : undefined}
                                className="flex min-w-0 max-w-32 flex-col items-center md:max-w-44"
                            >
                                {isDone ? (
                                    <Link
                                        href={item.href}
                                        className="group/step flex flex-col items-center gap-y-1.5 rounded-sm
                                                   px-1 focus-visible:ring-2 focus-visible:ring-accent/25
                                                   focus-visible:outline-none"
                                    >
                                        {circleContent}
                                        {textContent}
                                    </Link>
                                ) : (
                                    <div className="flex flex-col items-center gap-y-1.5 px-1">
                                        {circleContent}
                                        {textContent}
                                    </div>
                                )}
                            </li>

                            {index < steps.length - 1 && (
                                <li aria-hidden="true"
                                    className="mt-4 flex min-w-4 flex-1 items-center md:mt-4.25"
                                >
                                    <span className={`h-px w-full transition-colors duration-300
                                                      ${index < activeIndex ? "bg-accent" : "bg-primary/15"}`}
                                    />
                                </li>
                            )}
                        </Fragment>
                    )
                })}
            </ol>
        </nav>
    )
}
