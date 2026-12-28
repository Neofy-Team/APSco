"use client"

import { Children, isValidElement, useId } from "react"
import type { ReactNode } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import type { Swiper as SwiperType } from "swiper"
import { A11y, Autoplay, EffectFade, Keyboard, Navigation, Pagination } from "swiper/modules"
import { Swiper, SwiperSlide } from "swiper/react"
import type { SwiperOptions } from "swiper/types"
import { getLocaleDirection } from "@/i18n/routing"
import "swiper/css"
import "swiper/css/effect-fade"
import "./Slider.css"

type SliderProps = {
    children: ReactNode,
    label: string,
    className?: string,
    slideClassName?: string,
    effect?: "fade" | "slide",
    speed?: number,
    autoplayDelay?: number,
    reverseAutoplay?: boolean,
    pagination?: boolean,
    paginationVariant?: "overlay" | "outside",
    navigation?: boolean,
    slidesPerView?: number | "auto",
    spaceBetween?: number,
    breakpoints?: SwiperOptions["breakpoints"],
    loop?: boolean,
    rewind?: boolean,
}

const sliderModules = [A11y, Autoplay, EffectFade, Keyboard, Navigation, Pagination]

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
        slideClassName = "",
        effect = "fade",
        speed = 900,
        autoplayDelay = 5000,
        reverseAutoplay = false,
        pagination = true,
        paginationVariant = "overlay",
        navigation = false,
        slidesPerView = 1,
        spaceBetween = 0,
        breakpoints,
        loop = false,
        rewind = true,
    }: SliderProps
) {
    const locale = useLocale()
    const dir = getLocaleDirection(locale)
    const t = useTranslations("common.slider")
    const navId = useId().replace(/:/g, "")
    const prevClass = `slider-nav-prev-${navId}`
    const nextClass = `slider-nav-next-${navId}`

    const items = Children.toArray(children)
    const resolvedRewind = loop ? false : rewind

    return (
        <div className="relative">
            {navigation && items.length > 1 && (
                <div className="pointer-events-none absolute inset-x-0 top-1/2 z-20 hidden
                                -translate-y-1/2 items-center justify-between px-1.5 md:flex"
                >
                    <button type="button"
                            aria-label={t("prevSlide")}
                            className={`${prevClass} pointer-events-auto grid size-10 cursor-pointer
                                        place-items-center rounded-full border border-primary/25
                                        bg-primary-10/95 text-primary shadow-lg backdrop-blur-md
                                        transition-all duration-200 hover:border-accent hover:bg-accent
                                        hover:text-b focus-visible:ring-2 focus-visible:ring-accent/25
                                        focus-visible:outline-none disabled:pointer-events-none
                                        disabled:opacity-0`}
                    >
                        <ChevronLeft aria-hidden="true" className="size-5 rtl:rotate-180" />
                    </button>

                    <button type="button"
                            aria-label={t("nextSlide")}
                            className={`${nextClass} pointer-events-auto grid size-10 cursor-pointer
                                        place-items-center rounded-full border border-primary/25
                                        bg-primary-10/95 text-primary shadow-lg backdrop-blur-md
                                        transition-all duration-200 hover:border-accent hover:bg-accent
                                        hover:text-b focus-visible:ring-2 focus-visible:ring-accent/25
                                        focus-visible:outline-none disabled:pointer-events-none
                                        disabled:opacity-0`}
                    >
                        <ChevronRight aria-hidden="true" className="size-5 rtl:rotate-180" />
                    </button>
                </div>
            )}

            <Swiper
                key={dir}
                dir={dir}
                modules={sliderModules}
                effect={effect}
                fadeEffect={effect === "fade" ? { crossFade: true } : undefined}
                slidesPerView={slidesPerView}
                spaceBetween={spaceBetween}
                breakpoints={breakpoints}
                loop={loop}
                rewind={resolvedRewind}
                grabCursor
                keyboard={{ enabled: true }}
                speed={speed}
                autoplay={autoplayDelay > 0 ? {
                    delay: autoplayDelay,
                    pauseOnMouseEnter: true,
                    reverseDirection: reverseAutoplay,
                } : false}
                navigation={navigation ? { prevEl: `.${prevClass}`, nextEl: `.${nextClass}` } : false}
                pagination={pagination ? { clickable: true, dynamicBullets: items.length > 6 } : false}
                a11y={{
                    containerMessage: label,
                    containerRoleDescriptionMessage: t("carousel"),
                    itemRoleDescriptionMessage: t("slide"),
                    prevSlideMessage: t("prevSlide"),
                    nextSlideMessage: t("nextSlide"),
                    paginationBulletMessage: t("goToSlide", { index: "{{index}}" }),
                }}
                onInit={handleInit}
                className={`slider ${paginationVariant === "outside" ? "slider--outside" : ""} ${className}`}
            >
                {items.map((child, index) => (
                    <SwiperSlide
                        key={isValidElement(child) && child.key !== null ? child.key : index}
                        className={slideClassName}
                    >
                        {child}
                    </SwiperSlide>
                ))}
            </Swiper>
        </div>
    )
}
