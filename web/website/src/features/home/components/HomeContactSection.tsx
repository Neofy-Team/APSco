import { ArrowRight, ArrowUpRight } from "lucide-react"
import { getTranslations } from "next-intl/server"
import { Link } from "@/i18n/navigation"

export default async function HomeContactSection() {
    const t = await getTranslations("home.contact")

    return (
        <section id="start-a-conversation"
                 aria-labelledby="home-contact-title"
                 className="glass bg-accent-shades-30/85 px-5 py-6 text-primary lg:px-[2.9%] lg:py-7"
        >
            <div className="flex items-center gap-3 md:gap-5">
                <ArrowUpRight
                    aria-hidden="true"
                    viewBox="4 4 16 16"
                    strokeLinecap="butt"
                    strokeLinejoin="miter"
                    strokeWidth={2.2}
                    className="size-7 shrink-0 text-accent md:size-10 lg:size-12 rtl:-scale-x-100"
                />
                <h2 id="home-contact-title"
                    className="text-xl leading-snug font-extrabold tracking-tight text-w md:text-2xl"
                >
                    {t("title")}
                </h2>
            </div>
            <div className="mt-4 flex items-center justify-between gap-3 md:gap-6">
                <p className="min-w-0 text-s leading-relaxed text-primary-100 md:text-m">
                    {t("description")}
                </p>
                <Link
                    href="/contact-us/"
                    className="inline-flex min-h-11 max-w-[45%] shrink-0 items-center gap-2 rounded-sm bg-accent px-3 py-2.5 text-xs
                               leading-snug font-extrabold text-b transition-colors hover:bg-accent-tints-40
                               md:px-5 md:text-s"
                >
                    {t("cta")}
                    <ArrowRight aria-hidden="true" className="size-4 shrink-0 rtl:rotate-180" />
                </Link>
            </div>
        </section>
    )
}
