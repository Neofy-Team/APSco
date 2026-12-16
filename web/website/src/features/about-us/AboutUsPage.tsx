import Image from "next/image"
import { ArrowDown, ArrowRight } from "lucide-react"
import { getTranslations } from "next-intl/server"
import HomeProcessSection from "@/features/home/components/HomeProcessSection"
import { Link } from "@/i18n/navigation"
import DialDrawing from "./components/DialDrawing"

const principleKeys = ["person", "details", "maker"] as const

export default async function AboutUsPage() {
    const t = await getTranslations("about")

    return (
        <main className="flex flex-col gap-3 text-primary md:gap-4">
            <header className="glass relative isolate flex min-h-96 items-center bg-primary-10 px-6 py-10
                               md:min-h-[32vw] md:px-[6%]"
            >
                <Image
                    src="/images/home-about-assembly.webp"
                    alt={t("hero.imageAlt")}
                    fill
                    preload
                    sizes="100vw"
                    className="-z-20 object-cover object-[72%_center] md:object-center"
                />
                <div aria-hidden="true"
                     className="absolute inset-0 -z-10 bg-linear-to-r from-primary-10 via-primary-10/70
                                to-primary-10/60 md:via-primary-10/50 md:to-transparent md:to-70% rtl:bg-linear-to-l"
                />
                <div className="max-w-sm md:max-w-[42%]">
                    <p className="flex items-center gap-3 text-s font-bold text-accent">
                        <span aria-hidden="true" className="h-px w-9 bg-accent" />
                        {t("hero.eyebrow")}
                    </p>
                    <h1 className="mt-5 text-3xl leading-tight font-extrabold tracking-tight">
                        {t("hero.titleLine1")}
                        <span className="block text-accent-tints-40">{t("hero.titleLine2")}</span>
                    </h1>
                    <p className="mt-4 max-w-md text-l leading-relaxed text-primary-90">
                        {t("hero.description")}
                    </p>
                    <a href="#our-work"
                       className="mt-7 inline-flex items-center gap-3 rounded-sm bg-accent px-5 py-3 text-s
                                  font-bold text-b transition-colors hover:bg-accent-tints-40"
                    >
                        {t("hero.cta")}
                        <ArrowDown aria-hidden="true" className="size-4" />
                    </a>
                </div>
            </header>

            <section id="our-work"
                     aria-labelledby="work-title"
                     className="glass grid scroll-mt-32 items-center gap-8 bg-primary-10/70 px-6 py-10
                                md:px-[6%] lg:grid-cols-[2fr_3fr] lg:gap-16 lg:py-16"
            >
                <div>
                    <p className="text-s font-bold text-accent">{t("approach.eyebrow")}</p>
                    <h2 id="work-title"
                        className="mt-3 mb-7 text-2xl leading-tight font-extrabold tracking-tight text-balance"
                    >
                        {t("approach.title")}
                    </h2>
                    <DialDrawing />
                </div>
                <ol className="divide-y divide-primary/25">
                    {principleKeys.map((key, index) => (
                        <li key={key} className="flex gap-4 py-6 first:pt-0 last:pb-0 md:gap-7">
                            <span aria-hidden="true" className="pt-1 text-s font-bold text-accent tabular-nums">
                                {String(index + 1).padStart(2, "0")}
                            </span>
                            <div>
                                <h3 className="text-xl leading-tight font-bold">
                                    {t(`approach.principles.${key}.title`)}
                                </h3>
                                <p className="mt-3 max-w-prose leading-relaxed text-primary-90">
                                    {t(`approach.principles.${key}.text`)}
                                </p>
                            </div>
                        </li>
                    ))}
                </ol>
            </section>

            <HomeProcessSection />

            <section className="glass flex flex-wrap items-center justify-between gap-5 bg-accent-shades-30/85
                                px-6 py-8 md:px-[6%]"
            >
                <h2 className="text-xl font-bold text-w">{t("cta.title")}</h2>
                <Link
                    href="/contact-us/"
                    className="inline-flex items-center gap-3 rounded-sm bg-accent px-5 py-3 text-s font-bold
                               text-b transition-colors hover:bg-accent-tints-40"
                >
                    {t("cta.button")}
                    <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
                </Link>
            </section>
        </main>
    )
}
