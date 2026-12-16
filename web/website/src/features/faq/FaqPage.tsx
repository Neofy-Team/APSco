"use client"

import { useState } from "react"
import Image from "next/image"
import { ArrowRight, Boxes, Handshake, Layers, ListFilter, Plus } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import BaseButton from "@/components/Ui/BaseButton"
import { Link } from "@/i18n/navigation"
import type { FaqItem, FaqTopicId, FaqTopicOption } from "./questions"

type FaqPageProps = {
    topics: FaqTopicOption[],
    questions: FaqItem[],
}

const topicIcons: Record<FaqTopicId, LucideIcon> = {
    all: ListFilter,
    products: Boxes,
    process: Layers,
    partnerships: Handshake,
}

export default function FaqPage({ topics, questions }: FaqPageProps) {
    const t = useTranslations("faq.ui")
    const [topicId, setTopicId] = useState<FaqTopicId>("all")
    const [openId, setOpenId] = useState<string | null>(questions[0]?.id ?? null)

    const results = topicId === "all"
        ? questions
        : questions.filter(item => item.topicId === topicId)
    const activeTopicTitle = topics.find(item => item.id === topicId)?.title ?? topics[0]?.title ?? ""

    function selectTopic(nextTopicId: FaqTopicId) {
        setTopicId(nextTopicId)
        setOpenId(null)
    }

    return (
        <main className="glass overflow-clip! bg-primary-10/70 text-primary">
            <header className="relative isolate overflow-hidden border-b border-primary/10 px-5 py-10 text-center
                               bg-radial-[ellipse_at_bottom] from-accent-shades-30 to-transparent md:py-16"
            >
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
                    {t.rich("heading", {
                        accent: chunks => <span className="text-accent">{chunks}</span>,
                    })}
                </h1>
            </header>

            <div className="mx-auto grid max-w-6xl gap-7 px-5 py-8 md:px-10 lg:grid-cols-[16rem_1fr] lg:gap-16 lg:py-14">
                <aside className="self-start lg:sticky lg:top-32">
                    <h2 className="mb-4 text-s font-semibold text-primary-90">
                        {t("browseByTopic")}
                    </h2>
                    <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
                        {topics.map(({ id, title }) => {
                            const Icon = topicIcons[id]

                            return (
                                <BaseButton
                                    key={id}
                                    title={title}
                                    icon={<Icon aria-hidden="true" className="size-4 shrink-0" />}
                                    iconPosition="start"
                                    onClick={() => selectTopic(id)}
                                    ariaPressed={topicId === id}
                                    className={`flex min-h-12 items-center gap-2 border px-2 text-start text-s font-semibold
                                                transition-colors hover:border-accent lg:gap-3 lg:px-4
                                                ${topicId === id ? "border-accent bg-accent text-b" : "border-primary/10 text-primary"}`}
                                />
                            )
                        })}
                    </div>
                </aside>

                <section aria-label={t("questionsAriaLabel")}>
                    <h2 aria-live="polite" className="mb-3 text-xl font-bold">
                        {activeTopicTitle}
                    </h2>
                    {results.map(({ id, question, answer, link }) => {
                        const expanded = openId === id
                        const panelId = `answer-${id}`

                        return (
                            <div key={id} className="border-b border-primary/25">
                                <h3>
                                    <button type="button"
                                            aria-expanded={expanded}
                                            aria-controls={panelId}
                                            onClick={() => setOpenId(expanded ? null : id)}
                                            className="flex w-full cursor-pointer items-center justify-between gap-5 py-5
                                                       text-start text-m font-semibold hover:text-accent
                                                       focus-visible:outline-accent aria-expanded:text-accent md:text-l"
                                    >
                                        {question}
                                        <Plus
                                            aria-hidden="true"
                                            className={`size-6 shrink-0 text-accent duration-300 motion-safe:transition-transform
                                                        ${expanded ? "rotate-45" : ""}`}
                                        />
                                    </button>
                                </h3>
                                <div id={panelId}
                                     className={`grid transition-[grid-template-rows,opacity,visibility] duration-300
                                                 ease-in-out motion-reduce:transition-none
                                                 ${expanded ? "visible grid-rows-[1fr] opacity-100" : "invisible grid-rows-[0fr] opacity-0"}`}
                                >
                                    <div className="min-h-0 overflow-hidden">
                                        <div className="max-w-prose pe-5 pb-6 leading-relaxed text-primary-90">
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
                            <p>{t("emptyMessage")}</p>
                            <BaseButton
                                title={t("showAll")}
                                onClick={() => selectTopic("all")}
                                className="mt-4 text-accent underline"
                            />
                        </div>
                    )}
                    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-lg bg-accent/10 p-5">
                        <p className="font-bold">{t("stillHaveQuestions")}</p>
                        <Link
                            href="/contact-us/"
                            className="inline-flex items-center gap-2 font-semibold text-accent hover:underline"
                        >
                            {t("contactUs")}
                            <ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
                        </Link>
                    </div>
                </section>
            </div>
        </main>
    )
}
