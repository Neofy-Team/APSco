"use client"

import { Fragment } from "react"
import { ChevronRight } from "lucide-react"
import { useTranslations } from "next-intl"
import { Link, usePathname } from "@/i18n/navigation"

export type BreadcrumbItem = {
    label: string,
    href?: string,
}

type BreadcrumbVariant = "accent" | "category"

type BreadcrumbProps = {
    items?: BreadcrumbItem[],
    includeHome?: boolean,
    overrides?: Record<string, string>,
    hrefOverrides?: Record<string, string | null>,
    variant?: BreadcrumbVariant,
    className?: string,
}

type ResolvedCrumb = {
    key: string,
    label: string,
    href?: string,
    isLast: boolean,
}

const NON_LINKABLE_SEGMENTS = new Set(["categories", "page"])

function formatFallbackLabel(segment: string): string {
    return decodeURIComponent(segment)
        .replace(/-/g, " ")
        .replace(/^\w/, char => char.toUpperCase())
}

export default function Breadcrumb(
    {
        items,
        includeHome = true,
        overrides = {},
        hrefOverrides = {},
        variant = "accent",
        className = "",
    }: BreadcrumbProps
) {
    const t = useTranslations("common.breadcrumbs")
    const pathname = usePathname()

    const segmentLabels: Record<string, string> = {
        "categories": t("categories"),
        "products": t("products"),
        "articles": t("articles"),
        "about-us": t("aboutUs"),
        "contact-us": t("contactUs"),
        "faq": t("faq"),
        "cart": t("cart"),
    }

    const resolvedItems: ResolvedCrumb[] = (() => {
        if (items && items.length > 0) {
            const list: BreadcrumbItem[] = includeHome && items[0]?.href !== "/"
                ? [{ label: t("home"), href: "/" }, ...items]
                : items

            return list.map((item, index) => ({
                key: `${item.href ?? item.label}-${index}`,
                label: item.label,
                href: item.href,
                isLast: index === list.length - 1,
            }))
        }

        const segments = pathname.split("/").filter(Boolean)
        const autoList: ResolvedCrumb[] = [
            {
                key: "home",
                label: t("home"),
                href: "/",
                isLast: segments.length === 0,
            },
        ]

        let currentPath = ""
        segments.forEach((segment, index) => {
            currentPath += `/${segment}`
            const isLast = index === segments.length - 1
            const label = overrides[segment] ?? segmentLabels[segment] ?? formatFallbackLabel(segment)
            const hasHrefOverride = Object.prototype.hasOwnProperty.call(hrefOverrides, segment)
            const resolvedHref = hasHrefOverride
                ? (hrefOverrides[segment] ?? undefined)
                : NON_LINKABLE_SEGMENTS.has(segment)
                    ? undefined
                    : currentPath

            autoList.push({
                key: currentPath,
                label,
                href: resolvedHref,
                isLast,
            })
        })

        return autoList
    })()

    const linkHoverClass = variant === "category"
        ? "hover:text-category focus-visible:ring-category/25"
        : "hover:text-accent focus-visible:ring-accent/25"

    const activeTextClass = variant === "category"
        ? "text-category"
        : "text-accent"

    return (
        <nav aria-label={t("ariaLabel")} className={`min-w-0 ${className}`}>
            <ol className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 text-xs
                           font-bold text-primary-70 md:gap-x-2"
            >
                {resolvedItems.map(item => (
                    <Fragment key={item.key}>
                        <li className="min-w-0 max-w-full">
                            {item.isLast ? (
                                <span aria-current="page"
                                      className={`block truncate ${activeTextClass}`}
                                >
                                    {item.label}
                                </span>
                            ) : item.href ? (
                                <Link
                                    href={item.href}
                                    className={`block truncate rounded-[.2rem] transition-colors
                                                duration-200 focus-visible:ring-2
                                                focus-visible:outline-none ${linkHoverClass}`}
                                >
                                    {item.label}
                                </Link>
                            ) : (
                                <span className="block truncate">
                                    {item.label}
                                </span>
                            )}
                        </li>

                        {!item.isLast && (
                            <li aria-hidden="true" className="flex shrink-0 items-center">
                                <ChevronRight className="size-3.5 text-primary-60 rtl:rotate-180" />
                            </li>
                        )}
                    </Fragment>
                ))}
            </ol>
        </nav>
    )
}
