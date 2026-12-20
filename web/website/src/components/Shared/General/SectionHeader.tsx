import type { ReactNode } from "react"
import { ArrowRight } from "lucide-react"
import { Link } from "@/i18n/navigation"

type SectionHeaderProps = {
    title: string,
    eyebrow?: string,
    subtitle?: string,
    href?: string,
    actionLabel?: string,
    actionAriaLabel?: string,
    icon?: ReactNode,
    headingId?: string,
    className?: string,
}

export default function SectionHeader(
    {
        title,
        eyebrow,
        subtitle,
        href,
        actionLabel,
        actionAriaLabel,
        icon,
        headingId,
        className = "",
    }: SectionHeaderProps
) {
    return (
        <div className={`flex flex-col gap-y-1.5 text-start ${className}`}>
            {eyebrow && (
                <p className="text-xs leading-snug font-bold tracking-wide text-accent uppercase">
                    {eyebrow}
                </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-x-2.5">
                    {icon && (
                        <span aria-hidden="true"
                              className="grid size-8 shrink-0 place-items-center rounded-sm border
                                         border-accent/25 bg-accent/10 text-accent"
                        >
                            {icon}
                        </span>
                    )}

                    <h2 id={headingId}
                        className="min-w-0 text-xl leading-tight font-extrabold tracking-tight
                                   text-primary wrap-break-word md:text-2xl"
                    >
                        {title}
                    </h2>
                </div>

                {href && actionLabel && (
                    <Link
                        href={href}
                        aria-label={actionAriaLabel ?? actionLabel}
                        className="group/action inline-flex shrink-0 items-center gap-x-1.5 rounded-sm
                                   border border-primary/25 bg-primary-20/50 px-3 py-1.5 text-xs
                                   font-bold text-primary transition-all duration-200
                                   hover:border-accent hover:bg-accent/10 hover:text-accent
                                   focus-visible:ring-2 focus-visible:ring-accent/25
                                   focus-visible:outline-none md:px-4 md:py-2 md:text-s"
                    >
                        <span>{actionLabel}</span>
                        <ArrowRight
                            aria-hidden="true"
                            className="size-3.5 transition-transform duration-200 md:size-4
                                       group-hover/action:translate-x-0.5 rtl:rotate-180
                                       rtl:group-hover/action:-translate-x-0.5"
                        />
                    </Link>
                )}
            </div>

            {subtitle && (
                <p className="max-w-2xl text-xs leading-relaxed text-primary-80 md:text-s">
                    {subtitle}
                </p>
            )}
        </div>
    )
}
