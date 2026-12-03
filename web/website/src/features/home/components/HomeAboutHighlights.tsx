import { Box, Lightbulb, Settings } from "lucide-react"

const highlights = [
    {
        title: "Creative thinking",
        description: "Ideas with purpose",
        Icon: Box,
        iconColor: "text-accent",
    },
    {
        title: "Precision manufacturing",
        description: "Turning ideas into products",
        Icon: Settings,
        iconColor: "text-primary",
    },
    {
        title: "Direct access",
        description: "Products from the maker",
        Icon: Lightbulb,
        iconColor: "text-accent",
    },
]

export default function HomeAboutHighlights() {
    return (
        <div className="px-5 pb-6 md:px-[4.25%] lg:pb-[clamp(1.25rem,2.2vw,2.75rem)]">
            <ul className="grid border-t border-primary-50/50 md:grid-cols-3 lg:pt-[clamp(.5rem,1vw,1.25rem)]">
                {highlights.map(({ title, description, Icon, iconColor }) => (
                    <li
                        key={title}
                        className="flex items-center gap-4 border-t border-primary-50/50 py-4
                                   first:border-t-0 md:flex-col md:justify-start md:gap-3
                                   md:border-t-0 md:border-s md:px-3 md:pt-5 md:pb-0 md:text-center
                                   md:first:border-s-0 lg:gap-[1vw] lg:px-[2vw]"
                    >
                        <span
                            className="grid size-12 shrink-0 place-items-center rounded-full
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
                            <h3 className="text-base leading-tight font-bold text-balance
                                           lg:text-[clamp(1rem,1.65vw,1.78rem)]">
                                {title}
                            </h3>
                            <p className="mt-0.5 text-sm leading-tight text-primary-90
                                          lg:mt-[.3vw] lg:text-[clamp(.8rem,1.3vw,1.35rem)]">
                                {description}
                            </p>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    )
}
