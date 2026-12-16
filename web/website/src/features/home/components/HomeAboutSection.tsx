import { getTranslations } from "next-intl/server"
import HomeAboutHands from "./HomeAboutHands"
import HomeAboutHighlights from "./HomeAboutHighlights"

export default async function HomeAboutSection() {
    const t = await getTranslations("home.about")

    return (
        <section id="about-apsco"
                 aria-labelledby="home-about-title"
                 className="glass bg-primary-20/55 text-primary"
        >
            <div className="px-5 pt-7 text-center md:px-[4.25%] lg:pt-[clamp(1.5rem,3vw,3.5rem)]">
                <p className="text-s leading-tight font-bold text-accent">
                    {t("eyebrow")}
                </p>
                <h2 id="home-about-title"
                    className="mt-2 text-2xl leading-tight font-extrabold tracking-tight md:text-3xl lg:mt-[.55vw]"
                >
                    <span className="block md:inline">{t("titlePart1")}</span>
                    {" "}
                    <span className="block md:inline">{t("titlePart2")}</span>
                </h2>
                <p className="mx-auto mt-3 max-w-[44ch] text-s leading-relaxed text-balance
                              text-primary-90 md:text-m lg:mt-[.8vw] lg:text-l"
                >
                    {t("description")}
                </p>
            </div>

            <HomeAboutHands />

            <HomeAboutHighlights />
        </section>
    )
}
