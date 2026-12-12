import HomeAboutHands from "./HomeAboutHands"
import HomeAboutHighlights from "./HomeAboutHighlights"

export default function HomeAboutSection() {
    return (
        <section id="about-apsco"
                 aria-labelledby="home-about-title"
                 className="glass bg-primary-20/55 text-primary"
        >
            <div className="px-5 pt-7 text-center md:px-[4.25%] lg:pt-[clamp(1.5rem,3vw,3.5rem)]">
                <p className="text-s leading-tight font-bold text-accent">
                    About us
                </p>
                <h2
                    id="home-about-title"
                    className="mt-2 text-3xl leading-[1.05] font-extrabold tracking-tight lg:mt-[.55vw]"
                >
                    <span className="block md:inline">Six areas.</span>
                    {" "}
                    <span className="block md:inline">One vision.</span>
                </h2>
                <p className="mx-auto mt-3 max-w-[40ch] text-l leading-[1.35] text-balance
                              text-primary-90 lg:mt-[.9vw]">
                    At APSco, ideas become products for the varied needs of everyday life and business.
                </p>
            </div>

            <HomeAboutHands />

            <HomeAboutHighlights />
        </section>
    )
}
