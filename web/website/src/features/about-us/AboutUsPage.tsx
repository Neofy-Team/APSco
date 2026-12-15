import Image from "next/image"
import Link from "next/link"
import { ArrowDown, ArrowRight } from "lucide-react"
import HomeProcessSection from "@/features/home/components/HomeProcessSection"
import DialDrawing from "./components/DialDrawing"

const principles = [
    {
        title: "Start with the person",
        text: "Think about making coffee while watching milk rise in a pitcher. Can you find the steam dial without looking away? Questions like this help us decide where a control belongs and how it should feel.",
    },
    {
        title: "Make the details work together",
        text: "A dial is only one part of an assembly. Its shape, the clearance around it and the way it connects to the mechanism all affect how it turns. That’s where design and manufacturing meet.",
    },
    {
        title: "Keep the maker within reach",
        text: "We supply our products directly. When you need to discuss a design detail, a particular use or a partnership, you can bring that question to the people who make the product.",
    },
]

export default function AboutUsPage() {
    return (
        <main className="flex flex-col gap-3 text-primary md:gap-4">
            <header className="glass relative isolate flex min-h-96 items-center bg-primary-10 px-6 py-10
                               md:min-h-[32vw] md:px-[6%]">
                <Image
                    src="/images/home-about-assembly.webp"
                    alt="A technician making a fine adjustment to an espresso machine assembly"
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
                        About APSco
                    </p>
                    <h1 className="mt-5 text-3xl leading-tight font-extrabold tracking-tight">
                        Designed for use.
                        <span className="block text-accent-tints-40">Made by APSco.</span>
                    </h1>
                    <p className="mt-4 max-w-md text-l leading-relaxed text-primary-90">
                        We design, manufacture and supply products for the places where people live, learn and work.
                    </p>
                    <a href="#our-work"
                       className="mt-7 inline-flex items-center gap-3 rounded-sm bg-accent px-5 py-3 text-s
                                  font-bold text-b transition-colors hover:bg-accent-tints-40"
                    >
                        Explore our work
                        <ArrowDown aria-hidden="true" className="size-4 rtl:rotate-180" />
                    </a>
                </div>
            </header>

            <section id="our-work"
                     aria-labelledby="work-title"
                     className="glass grid scroll-mt-32 items-center gap-8 bg-primary-10/70 px-6 py-10
                                md:px-[6%] lg:grid-cols-[2fr_3fr] lg:gap-16 lg:py-16">
                <div>
                    <p className="text-s font-bold text-accent">Our approach</p>
                    <h2 id="work-title" className="mt-3 mb-7 text-2xl leading-tight font-extrabold tracking-tight text-balance">
                        What goes into a simple turn of a dial?
                    </h2>
                    <DialDrawing />
                </div>
                <ol className="divide-y divide-primary/25">
                    {principles.map(({ title, text }, index) => (
                        <li key={title} className="flex gap-4 py-6 first:pt-0 last:pb-0 md:gap-7">
                            <span aria-hidden="true" className="pt-1 text-s font-bold text-accent tabular-nums">
                                {String(index + 1).padStart(2, "0")}
                            </span>
                            <div>
                                <h3 className="text-xl leading-tight font-bold">{title}</h3>
                                <p className="mt-3 max-w-prose leading-relaxed text-primary-90">{text}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </section>

            <HomeProcessSection />

            <section className="glass flex flex-wrap items-center justify-between gap-5 bg-accent-shades-30/85
                                px-6 py-8 md:px-[6%]">
                <h2 className="text-xl font-bold text-w">Have a product or partnership in mind?</h2>
                <Link
                    href="/contact-us/"
                    className="inline-flex items-center gap-3 rounded-sm bg-accent px-5 py-3 text-s font-bold
                               text-b transition-colors hover:bg-accent-tints-40"
                >
                    Contact us
                    <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
                </Link>
            </section>
        </main>
    )
}
