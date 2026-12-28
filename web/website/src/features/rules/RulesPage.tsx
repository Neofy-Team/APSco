import { ArrowRight } from "lucide-react"
import { getFormatter, getTranslations } from "next-intl/server"
import Breadcrumb from "@/components/Shared/General/Breadcrumb"
import { Link } from "@/i18n/navigation"

const sections = ["account", "selection", "delivery", "international", "tracking"] as const

export default async function RulesPage() {
    const [t, format] = await Promise.all([getTranslations("rules"), getFormatter()])
    const title = t("meta.title")

    return (
        <main className="glass bg-primary-10/95 px-5 py-6 md:px-10 md:py-9 lg:px-[6%] lg:py-12">
            <div className="mx-auto max-w-6xl">
                <Breadcrumb items={[{ label: title }]} />
                <div className="mt-6 grid items-start gap-6 md:mt-9 lg:grid-cols-[1fr_2fr] lg:gap-14">
                    <div className="lg:sticky lg:top-28">
                        <h1 className="text-2xl leading-tight font-extrabold text-balance text-w lg:text-3xl">
                            {title}
                        </h1>
                        <p className="mt-4 max-w-prose text-m leading-relaxed text-primary-90">
                            {t("intro")}
                        </p>
                        <Link
                            href="/contact-us/"
                            className="mt-3 inline-flex min-h-11 items-center gap-2 text-s font-bold
                                       text-accent transition-colors hover:text-accent-tints-30"
                        >
                            {t("contact")}
                            <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
                        </Link>
                    </div>
                    <ol className="divide-y divide-primary/10 border-t border-primary/10 lg:border-t-0">
                        {sections.map((key, index) => (
                            <li key={key}
                                className="flex gap-3 py-5 last:pb-0 md:gap-5 md:py-6 lg:first:pt-0"
                            >
                                <span aria-hidden="true" className="text-l font-bold tabular-nums text-accent">
                                    {format.number(index + 1, { minimumIntegerDigits: 2 })}
                                </span>
                                <div>
                                    <h2 className="text-l font-bold text-primary">
                                        {t(`sections.${key}.heading`)}
                                    </h2>
                                    <p className="mt-2 text-s leading-loose text-primary-90 md:text-m">
                                        {t(`sections.${key}.body`)}
                                    </p>
                                </div>
                            </li>
                        ))}
                    </ol>
                </div>
            </div>
        </main>
    )
}
