import { Box, CircleCheck, Factory, Lightbulb } from "lucide-react"
import { getTranslations } from "next-intl/server"

const processStepDefinitions = [
    {
        id: "ideasDesign" as const,
        number: "1",
        Icon: Lightbulb,
    },
    {
        id: "manufacturing" as const,
        number: "2",
        Icon: Factory,
    },
    {
        id: "productReview" as const,
        number: "3",
        Icon: CircleCheck,
    },
    {
        id: "salesSupply" as const,
        number: "4",
        Icon: Box,
    },
]

export default async function HomeProcessSection() {
    const t = await getTranslations("home.process")

    return (
        <section id="our-process"
                 aria-labelledby="home-process-title"
                 className="glass grid items-center gap-y-6 bg-primary-10/60 px-5 py-6 text-primary
                            lg:grid-cols-[minmax(0,68fr)_minmax(0,32fr)] lg:gap-x-[4%]
                            lg:px-[2.8%] lg:py-7"
        >
            <div className="text-start lg:col-start-2 lg:row-start-1">
                <p className="text-xs leading-snug font-bold text-accent md:text-s">
                    {t("eyebrow")}
                </p>
                <h2 id="home-process-title"
                    className="mt-1.5 text-xl leading-snug font-extrabold tracking-tight md:text-2xl"
                >
                    <span className="block">{t("titleLine1")}</span>
                    <span className="block">{t("titleLine2")}</span>
                </h2>
            </div>

            <ol className="grid grid-cols-2 gap-x-4 gap-y-5 md:grid-cols-4
                           lg:col-start-1 lg:row-start-1 lg:border-e lg:border-primary/25
                           lg:pe-6"
            >
                {processStepDefinitions.map(({ id, number, Icon }) => (
                    <li key={number}
                        className="relative min-w-0 text-center md:after:absolute md:after:start-[82%]
                                   md:after:top-3.5 md:after:h-px md:after:w-[36%]
                                   md:after:bg-primary/25 md:last:after:hidden"
                    >
                        <div className="flex items-center justify-center gap-2.5">
                            <Icon
                                aria-hidden="true"
                                className="size-6 text-primary-90 md:size-7 lg:size-8"
                                strokeWidth={1.45}
                            />
                            <span aria-hidden="true"
                                  className="rounded-sm bg-accent px-1.5 py-0.5 text-xs
                                             leading-none font-extrabold text-b"
                            >
                                {number}
                            </span>
                        </div>
                        <h3 className="mt-2 text-xs leading-snug font-bold text-primary md:text-s">
                            {t(`steps.${id}.title`)}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-primary-80">
                            {t(`steps.${id}.description`)}
                        </p>
                    </li>
                ))}
            </ol>
        </section>
    )
}
