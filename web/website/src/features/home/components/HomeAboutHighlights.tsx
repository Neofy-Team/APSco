import { Box, Lightbulb, Settings } from "lucide-react"
import { getTranslations } from "next-intl/server"

const highlightDefinitions = [
    {
        id: "creativeThinking" as const,
        Icon: Box,
        iconColor: "text-accent",
    },
    {
        id: "precisionManufacturing" as const,
        Icon: Settings,
        iconColor: "text-primary",
    },
    {
        id: "directAccess" as const,
        Icon: Lightbulb,
        iconColor: "text-accent",
    },
]

export default async function HomeAboutHighlights() {
    const t = await getTranslations("home.about.highlights")

    return (
        <div className="px-5 pb-6 md:px-[4.25%] lg:pb-[clamp(1.25rem,2.2vw,2.75rem)]">
            <ul className="grid border-t border-primary-50/50 md:grid-cols-3 lg:pt-[clamp(.5rem,1vw,1.25rem)]">
                {highlightDefinitions.map(({ id, Icon, iconColor }) => (
                    <li key={id}
                        className="flex items-center gap-4 border-t border-primary-50/50 py-4
                                   first:border-t-0 md:flex-col md:justify-start md:gap-3
                                   md:border-t-0 md:border-s md:px-3 md:pt-5 md:pb-0 md:text-center
                                   md:first:border-s-0 lg:gap-[1vw] lg:px-[2vw]"
                    >
                        <span className="grid size-12 shrink-0 place-items-center rounded-full
                                         border border-primary-50/60 bg-primary-10/50
                                         md:size-14 lg:size-[clamp(3.5rem,4.6vw,5.5rem)]"
                        >
                            <Icon
                                aria-hidden="true"
                                strokeWidth={1.5}
                                className={`size-6 md:size-7 lg:size-[clamp(1.75rem,2.35vw,2.9rem)] ${iconColor}`}
                            />
                        </span>
                        <div className="min-w-0">
                            <h3 className="text-l leading-tight font-bold text-balance">
                                {t(`${id}.title`)}
                            </h3>
                            <p className="mt-0.5 text-s leading-tight text-primary-90 lg:mt-[.3vw]">
                                {t(`${id}.description`)}
                            </p>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    )
}
