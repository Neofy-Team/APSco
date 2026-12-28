import { ArrowRight, ArrowUpRight } from "lucide-react"
import { getTranslations } from "next-intl/server"
import { Link } from "@/i18n/navigation"

export default async function HomeContactSection() {
    const t = await getTranslations("home.contact")

    return (
        <section id="start-a-conversation"
                 aria-labelledby="home-contact-title"
                 className="glass grid items-center bg-accent-shades-30/85 px-5 py-6 text-primary
                            lg:grid-cols-[minmax(0,34fr)_minmax(0,66fr)] lg:gap-x-8
                            lg:px-[2.9%] lg:py-7"
        >
            <div className="text-start lg:col-start-2 lg:row-start-1">
                <h2 id="home-contact-title"
                    className="text-xl leading-snug font-extrabold tracking-tight text-w md:text-2xl"
                >
                    {t("title")}
                </h2>
                <p className="mt-1.5 text-s leading-relaxed text-primary-90 md:text-m">
                    {t("description")}
                </p>
                <div className="mt-4 flex justify-start">
                    <Link
                        href="/contact-us/"
                        className="inline-flex items-center gap-2 rounded-sm bg-accent px-4 py-2.5 text-xs
                                   leading-none font-extrabold text-b transition-colors hover:bg-accent-tints-40
                                   md:px-5 md:text-s"
                    >
                        {t("cta")}
                        <ArrowRight aria-hidden="true" className="size-4 shrink-0 rtl:rotate-180" />
                    </Link>
                </div>
            </div>

            <ArrowUpRight
                aria-hidden="true"
                viewBox="4 4 16 16"
                strokeLinecap="butt"
                strokeLinejoin="miter"
                strokeWidth={2.2}
                className="hidden text-accent lg:col-start-1 lg:row-start-1 lg:block
                           lg:size-22 xl:size-26 rtl:-scale-x-100"
            />
        </section>
    )
}
