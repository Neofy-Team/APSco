"use client"

import Image from "next/image"
import { useRef } from "react"
import { useTranslations } from "next-intl"
import useScrollProgress from "@/hooks/useScrollProgress"
import "./HomeAboutHands.css"

export default function HomeAboutHands() {
    const t = useTranslations("home.about")
    const stageRef = useRef<HTMLDivElement>(null)

    useScrollProgress(stageRef)

    return (
        <div ref={stageRef}
             role="img"
             aria-label={t("handsAriaLabel")}
             className="about-hands"
        >
            <span aria-hidden="true" className="about-hands-aura" />
            <Image
                src="/images/home-about-robot-hand-left.webp"
                alt=""
                width={1602}
                height={1073}
                sizes="(min-width: 64rem) 50vw, (min-width: 48rem) 54vw, 72vw"
                draggable={false}
                className="about-hand about-hand-left"
            />
            <Image
                src="/images/home-about-robot-hand-right.webp"
                alt=""
                width={1602}
                height={1073}
                sizes="(min-width: 64rem) 50vw, (min-width: 48rem) 54vw, 72vw"
                draggable={false}
                className="about-hand about-hand-right"
            />
            <span aria-hidden="true" className="about-hands-spark" />
        </div>
    )
}
