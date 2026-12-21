import { ArrowRight } from "lucide-react"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"

type SectionHeaderProps = {
    title: string,
    href: string,
}

export default function SectionHeader({ title, href }: SectionHeaderProps) {
    const t = useTranslations("account")

    return (
        <div className="flex flex-wrap items-center justify-between gap-x-3 border-b border-primary/15 px-4 py-2 md:px-5">
            <h2 className="min-w-0 text-m font-bold [overflow-wrap:anywhere] md:text-l">{title}</h2>
            <Link
                href={href}
                aria-label={`${t("viewAll")} · ${title}`}
                className="group inline-flex min-h-11 items-center gap-1 text-s font-bold text-accent hover:text-primary"
            >
                {t("viewAll")}
                <ArrowRight
                    aria-hidden="true"
                    className="size-4 transition-transform motion-safe:group-hover:translate-x-0.5
                               rtl:rotate-180 rtl:motion-safe:group-hover:-translate-x-0.5"
                />
            </Link>
        </div>
    )
}
