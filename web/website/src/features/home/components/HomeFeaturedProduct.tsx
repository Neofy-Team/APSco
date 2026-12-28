import Image from "next/image"
import { Plus } from "lucide-react"
import { getTranslations } from "next-intl/server"
import { Link } from "@/i18n/navigation"

export default async function HomeFeaturedProduct() {
    const t = await getTranslations("home.featured")

    return (
        <section id="featured-product"
                 aria-labelledby="home-featured-title"
                 className="glass group relative grid gap-y-5 bg-primary-20/55 px-5 py-6 text-primary
                            lg:grid-cols-[minmax(0,64fr)_minmax(0,36fr)] lg:gap-x-[4%]
                            lg:p-4 lg:pe-[2.8%]"
        >
            <div className="flex flex-col justify-center text-start lg:col-start-2 lg:row-start-1 lg:py-2">
                <p className="text-xs leading-snug font-bold text-accent md:text-s">
                    {t("eyebrow")}
                </p>
                <h2 id="home-featured-title"
                    className="mt-2 text-xl leading-snug font-extrabold tracking-tight md:text-2xl"
                >
                    <span className="block">{t("titleLine1")}</span>
                    <span className="block">{t("titleLine2")}</span>
                </h2>
                <p className="mt-2.5 text-s leading-relaxed text-primary-90 md:text-m">
                    {t("description")}
                </p>
                <div className="mt-5 flex justify-start lg:mt-6">
                    <Link
                        href="/categories/espresso-machines/"
                        className="inline-flex min-h-11 items-center rounded-sm bg-accent px-5 py-2.5 text-xs
                                   font-extrabold text-b transition-colors after:absolute after:inset-0
                                   after:z-10 group-hover:bg-accent-tints-40 md:text-s"
                    >
                        {t("cta")}
                    </Link>
                </div>
            </div>

            <figure className="relative isolate flex aspect-[1.75/1] min-w-0 items-end overflow-hidden
                               rounded-sm bg-bg md:aspect-[2.8/1] lg:col-start-1 lg:row-start-1
                               lg:aspect-[3.1/1]"
            >
                <Image
                    src="/images/home-espresso-detail.webp"
                    alt={t("imageAlt")}
                    fill
                    sizes="(min-width: 64rem) 60vw, 100vw"
                    className="-z-10 object-cover object-[61%_center]"
                />
                <figcaption className="flex w-full items-center gap-1.5 bg-linear-to-t from-b/80 to-transparent
                                       px-3.5 pt-6 pb-3 text-xs font-bold text-primary lg:px-5"
                >
                    <Plus aria-hidden="true" className="size-[1.35em] shrink-0 text-accent" strokeWidth={3} />
                    {t("caption")}
                </figcaption>
            </figure>
        </section>
    )
}
