"use client"

import { Children, isValidElement } from "react"
import type { ReactNode } from "react"
import { useLocale, useTranslations } from "next-intl"
import type { Swiper as SwiperType } from "swiper"
import { A11y, Autoplay, EffectFade, Pagination } from "swiper/modules"
import { Swiper, SwiperSlide } from "swiper/react"
import { getLocaleDirection } from "@/i18n/routing"
import "swiper/css"
import "swiper/css/effect-fade"
import "./Slider.css"

type SliderProps = {
    children: ReactNode,
    label: string,
    className?: string,
    effect?: "fade" | "slide",
    speed?: number,
    autoplayDelay?: number,
    pagination?: boolean,
}

const sliderModules = [A11y, Autoplay, EffectFade, Pagination]

function handleInit(swiper: SwiperType) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        swiper.autoplay.stop()
        swiper.params.speed = 0
    }
}

export default function Slider(
    {
        children,
        label,
        className = "",
        effect = "fade",
        speed = 900,
        autoplayDelay = 5000,
        pagination = true,
    }: SliderProps
) {
    const locale = useLocale()
    const dir = getLocaleDirection(locale)
    const t = useTranslations("common.slider")

    return (
        <Swiper
            key={dir}
            dir={dir}
            modules={sliderModules}
            effect={effect}
            fadeEffect={{ crossFade: true }}
            rewind
            grabCursor
            speed={speed}
            autoplay={autoplayDelay > 0 ? { delay: autoplayDelay, pauseOnMouseEnter: true } : false}
            pagination={pagination ? { clickable: true } : false}
            a11y={{
                containerMessage: label,
                containerRoleDescriptionMessage: t("carousel"),
                itemRoleDescriptionMessage: t("slide"),
                prevSlideMessage: t("prevSlide"),
                nextSlideMessage: t("nextSlide"),
                paginationBulletMessage: t("goToSlide", { index: "{{index}}" }),
            }}
            onInit={handleInit}
            className={`slider ${className}`}
        >
            {Children.toArray(children).map((child, index) => (
                <SwiperSlide key={isValidElement(child) ? child.key : index}>
                    {child}
                </SwiperSlide>
            ))}
        </Swiper>
    )
}
