import { ArrowRight } from "lucide-react"
import { getTranslations } from "next-intl/server"
import { Link } from "@/i18n/navigation"

export default async function LocaleNotFound() {
    const t = await getTranslations("common.notFound")

    return (
        <div className="flex min-h-dvh items-center justify-center p-5">
            <main className="glass max-w-md bg-primary-10/70 p-8 text-center text-primary">
                <p className="inline-block rounded-sm border border-accent/25 bg-accent/10
                              px-3 py-1 text-xs font-bold text-accent"
                >
                    {t("badge")}
                </p>
                <h1 className="mt-4 text-2xl leading-tight font-extrabold tracking-tight">
                    {t("title")}
                </h1>
                <p className="mt-3 text-s leading-relaxed text-primary-80">
                    {t("description")}
                </p>
                <Link
                    href="/"
                    className="mt-6 inline-flex items-center gap-x-2 rounded-[.2rem]
                               bg-accent px-5 py-2.5 text-s font-extrabold text-b
                               transition-colors duration-200 hover:bg-accent-tints-40"
                >
                    {t("backHome")}
                    <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
                </Link>
            </main>
        </div>
    )
}
