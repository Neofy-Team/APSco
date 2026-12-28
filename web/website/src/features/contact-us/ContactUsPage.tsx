import { ArrowRight, CircleHelp } from "lucide-react"
import { getTranslations } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import ContactForm from "./components/ContactForm"
import PaperPlane from "./components/PaperPlane"

export default async function ContactUsPage() {
    const t = await getTranslations("contact")

    return (
        <main className="glass grid overflow-clip! bg-primary-10/80 text-primary lg:grid-cols-[43fr_57fr]">
            <section aria-labelledby="contact-title"
                     className="relative isolate flex flex-col overflow-hidden border-b border-primary/15
                                bg-linear-to-br from-accent-shades-30/85 via-primary-20/40 to-accent-shades-30/50
                                px-5 py-7 md:px-10 lg:border-e lg:border-b-0 lg:px-[11%] lg:py-14"
            >
                <div className="max-lg:max-w-xl">
                    <p className="flex items-center gap-3 text-s font-bold text-accent">
                        <span aria-hidden="true" className="h-px w-9 bg-accent" />
                        {t("title")}
                    </p>
                    <h1 id="contact-title"
                        className="mt-4 text-2xl leading-tight font-extrabold tracking-tight text-balance text-w lg:text-3xl"
                    >
                        {t("heading")}
                    </h1>
                    <p className="mt-4 max-w-md text-m leading-relaxed text-primary-100">
                        {t("intro")}
                    </p>
                </div>
                <PaperPlane />
                <Link
                    href="/faq/"
                    className="group mt-5 inline-flex w-fit items-center gap-2 text-s font-semibold
                               text-accent-tints-30 transition-colors hover:text-w lg:mt-auto"
                >
                    <CircleHelp aria-hidden="true" className="size-5" />
                    {t("faq")}
                    <ArrowRight
                        aria-hidden="true"
                        className="size-4 transition-transform group-hover:translate-x-1
                                   rtl:rotate-180 rtl:group-hover:-translate-x-1"
                    />
                </Link>
            </section>
            <ContactForm />
        </main>
    )
}
