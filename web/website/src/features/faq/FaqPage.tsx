"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Boxes, Handshake, Layers, ListFilter, Plus } from "lucide-react"
import BaseButton from "@/components/Ui/BaseButton"
import { questions } from "./questions"

const topics = [
    { title: "All questions", Icon: ListFilter },
    { title: "Products", Icon: Boxes },
    { title: "Our process", Icon: Layers },
    { title: "Partnerships", Icon: Handshake },
]

export default function FaqPage() {
    const [topic, setTopic] = useState(topics[0].title)
    const [open, setOpen] = useState<string | null>(questions[0]?.question ?? null)
    const results = topic === topics[0].title ? questions : questions.filter(item => item.topic === topic)

    function selectTopic(title: string) {
        setTopic(title)
        setOpen(null)
    }

    return (
        <main className="glass overflow-clip! bg-primary-10/70 text-primary">
            <header className="relative isolate overflow-hidden border-b border-primary/10 px-5 py-10 text-center
                               bg-radial-[ellipse_at_bottom] from-accent-shades-30 to-transparent md:py-16">
                {["left", "right"].map(side => (
                    <Image
                        key={side}
                        src={`/images/home-about-robot-hand-${side}.webp`}
                        alt=""
                        width={1602}
                        height={1053}
                        sizes="(min-width: 768px) 32vw, 0px"
                        className={`absolute top-1/2 -z-10 hidden w-[32%] -translate-y-1/2 md:block
                                    ${side === "left" ? "-left-[8%]" : "-right-[8%]"}`}
                    />
                ))}
                <h1 className="mx-auto max-w-[18ch] text-3xl leading-tight font-extrabold tracking-tight text-balance">
                    Frequently asked <span className="text-accent">questions</span>
                </h1>
            </header>

            <div className="mx-auto grid max-w-6xl gap-7 px-5 py-8 md:px-10 lg:grid-cols-[16rem_1fr] lg:gap-16 lg:py-14">
                <aside className="self-start lg:sticky lg:top-32">
                    <h2 className="mb-4 text-s font-semibold text-primary-90">Browse by topic</h2>
                    <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
                        {topics.map(({ title, Icon }) => (
                            <BaseButton
                                key={title}
                                title={title}
                                icon={<Icon aria-hidden="true" className="size-4 shrink-0" />}
                                iconPosition="start"
                                onClick={() => selectTopic(title)}
                                ariaPressed={topic === title}
                                className={`flex min-h-12 items-center gap-2 border px-2 text-start text-s font-semibold
                                            transition-colors hover:border-accent lg:gap-3 lg:px-4
                                            ${topic === title ? "border-accent bg-accent text-b" : "border-primary/10 text-primary"}`}
                            />
                        ))}
                    </div>
                </aside>

                <section aria-label="Questions">
                    <h2 aria-live="polite" className="mb-3 text-xl font-bold">
                        {topic}
                    </h2>
                    {results.map(({ question, answer, link }) => {
                        const expanded = open === question
                        const id = `answer-${questions.findIndex(item => item.question === question)}`

                        return (
                            <div key={question} className="border-b border-primary/25">
                                <h3>
                                    <button type="button"
                                            aria-expanded={expanded}
                                            aria-controls={id}
                                            onClick={() => setOpen(expanded ? null : question)}
                                            className="flex w-full cursor-pointer items-center justify-between gap-5 py-5
                                                       text-start text-m font-semibold hover:text-accent
                                                       focus-visible:outline-accent aria-expanded:text-accent md:text-l"
                                    >
                                        {question}
                                        <Plus
                                            aria-hidden="true"
                                            className={`size-6 shrink-0 text-accent motion-safe:transition-transform
                                                        duration-300 ${expanded ? "rotate-45" : ""}`}
                                        />
                                    </button>
                                </h3>
                                <div id={id}
                                     className={`grid transition-[grid-template-rows,opacity,visibility] duration-300
                                                 ease-in-out motion-reduce:transition-none
                                                 ${expanded ? "visible grid-rows-[1fr] opacity-100" : "invisible grid-rows-[0fr] opacity-0"}`}
                                >
                                    <div className="min-h-0 overflow-hidden">
                                        <div className="max-w-prose pb-6 pe-5 leading-relaxed text-primary-90">
                                            <p>{answer}</p>
                                            {link && (
                                                <Link
                                                    href={link.href}
                                                    className="mt-4 inline-flex items-center gap-2 text-s font-bold text-accent hover:underline"
                                                >
                                                    {link.title}
                                                    <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
                                                </Link>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                    {!results.length && (
                        <div className="py-8">
                            <p>No matching questions in this topic.</p>
                            <BaseButton
                                title="Show all questions"
                                onClick={() => selectTopic(topics[0].title)}
                                className="mt-4 text-accent underline"
                            />
                        </div>
                    )}
                    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-lg bg-accent/10 p-5">
                        <p className="font-bold">Still have questions?</p>
                        <Link href="/contact-us/" className="inline-flex items-center gap-2 font-semibold text-accent hover:underline">
                            Contact us
                            <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
                        </Link>
                    </div>
                </section>
            </div>
        </main>
    )
}
