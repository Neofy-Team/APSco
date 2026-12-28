import Image from "next/image"
import { MessageCircleMore } from "lucide-react"
import { useTranslations } from "next-intl"
import LanguageSwitcher from "@/components/Shared/General/LanguageSwitcher"
import { Link } from "@/i18n/navigation"
import HeaderLogo from "./HeaderLogo"

export default function Footer() {
    const t = useTranslations("layout.footer")

    const columns = [
        {
            id: 1,
            title: t("aboutColumn.title"),
            links: [
                { id: 1, title: t("aboutColumn.aboutUs"), href: "/about-us" },
                { id: 2, title: t("aboutColumn.whatWeDo"), href: "/#our-products" },
                { id: 3, title: t("aboutColumn.ourProcess"), href: "/#our-process" },
                { id: 4, title: t("aboutColumn.rules"), href: "/rules/" },
            ],
        },
        {
            id: 2,
            title: t("productsColumn.title"),
            links: [
                { id: 1, title: t("productsColumn.medicalProducts"), href: "/categories/medical-equipment" },
                { id: 2, title: t("productsColumn.espressoMachine"), href: "/categories/espresso-machines" },
                { id: 3, title: t("productsColumn.learningKits"), href: "/categories/learning-kits" },
                { id: 4, title: t("productsColumn.moreProducts"), href: "/#our-products" },
            ],
        },
    ]

    return (
        <footer className="glass w-full overflow-visible! bg-primary-10/60 px-4 py-5 md:px-6 md:py-6">
            <div className="grid grid-cols-2 gap-x-6 gap-y-6 border-b border-primary/15 pb-5
                            md:grid-cols-3 md:pb-6 lg:flex lg:justify-between lg:px-2"
            >
                <div className="col-span-2 flex flex-col justify-center gap-y-2 md:col-span-3
                                lg:flex-1 lg:border-e lg:border-primary/15 lg:pe-6"
                >
                    <Link
                        href="/"
                        aria-label="APSco"
                        className="inline-flex w-fit items-center transition-opacity duration-200 hover:opacity-90"
                    >
                        <HeaderLogo className="h-6.5 w-auto md:h-7.5" />
                    </Link>

                    <p className="max-w-xs text-xs leading-relaxed text-primary-80 md:text-s">
                        {t("tagline")}
                    </p>
                </div>

                {columns.map(column => (
                    <div key={column.id}
                         className="flex md:justify-center lg:flex-1 lg:border-e lg:border-primary/15 lg:px-6"
                    >
                        <div className="flex flex-col gap-y-2">
                            <h3 className="text-xs font-bold tracking-wide text-primary md:text-s">
                                {column.title}
                            </h3>

                            <div className="flex flex-col gap-y-1.5">
                                {column.links.map(link => (
                                    <Link
                                        href={link.href}
                                        key={link.id}
                                        className="text-xs leading-relaxed text-primary-80 transition-colors
                                                   duration-200 hover:text-accent md:text-s"
                                    >
                                        {link.title}
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </div>
                ))}

                <div className="col-span-2 flex md:col-span-1 md:justify-center lg:flex-1 lg:ps-6">
                    <div className="flex flex-col gap-y-2">
                        <h3 className="text-xs font-bold tracking-wide text-primary md:text-s">
                            {t("contact.title")}
                        </h3>

                        <Link
                            href="/contact-us"
                            className="inline-flex items-center gap-x-2 text-xs leading-relaxed
                                       text-primary-80 transition-colors duration-200
                                       hover:text-accent md:text-s"
                        >
                            <span>{t("contact.subtitle")}</span>
                            <MessageCircleMore aria-hidden="true" className="size-4 shrink-0 text-accent" />
                        </Link>
                    </div>
                </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
                <div className="md:flex-1">
                    <LanguageSwitcher placement="top" align="start" showFullLabelOnDesktop />
                </div>

                <p className="order-last w-full text-center text-xs text-primary-70 md:order-none md:w-auto">
                    {t("copyright")}
                </p>

                <div className="flex shrink-0 items-center justify-end gap-x-2.5 md:flex-1 md:gap-x-3.5">
                    <Image
                        src="/icons/telegram.svg"
                        width={32}
                        height={32}
                        alt={t("social.telegram")}
                        className="size-6 shrink-0 opacity-85 transition-[transform,opacity]
                                   duration-200 hover:scale-105 hover:opacity-100 md:size-7"
                    />
                    <Image
                        src="/icons/instagram.svg"
                        width={32}
                        height={32}
                        alt={t("social.instagram")}
                        className="size-6 shrink-0 opacity-85 transition-[transform,opacity]
                                   duration-200 hover:scale-105 hover:opacity-100 md:size-7"
                    />
                    <Image
                        src="/icons/whatsapp.svg"
                        width={32}
                        height={32}
                        alt={t("social.whatsapp")}
                        className="size-6 shrink-0 opacity-85 transition-[transform,opacity]
                                   duration-200 hover:scale-105 hover:opacity-100 md:size-7"
                    />
                </div>
            </div>
        </footer>
    )
}
