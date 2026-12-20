"use client"

import { useEffect, useRef, useState } from "react"
import type { PointerEvent } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight, Sparkles, ZoomIn, ZoomOut } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import type { Swiper as SwiperType } from "swiper"
import { A11y, Keyboard } from "swiper/modules"
import { Swiper, SwiperSlide } from "swiper/react"
import { getLocaleDirection } from "@/i18n/routing"
import { useProductDetail } from "../ProductProvider"
import type { ProductGalleryVariant } from "../product-detail"
import "swiper/css"

const galleryModules = [A11y, Keyboard]
const TAP_THRESHOLD_PX = 8

type DragState = {
    pointerId: number,
    pointerType: string,
    startX: number,
    startY: number,
    lastX: number,
    lastY: number,
    moved: boolean,
}

function clampPercent(value: number): number {
    return Math.min(100, Math.max(0, value))
}

function getStageImageClasses(variant: ProductGalleryVariant): string {
    switch (variant) {
        case "framed-photo":
            return "object-cover"
        case "macro-upper":
            return "object-contain p-4 scale-[1.34] -translate-y-[7%] min-[420px]:p-6 md:p-8"
        case "macro-lower":
            return "object-contain p-4 scale-[1.28] translate-y-[7%] min-[420px]:p-6 md:p-8"
        case "blueprint":
            return "object-contain p-7 scale-[0.92] min-[420px]:p-9 md:p-11"
        case "hero":
        default:
            return "object-contain p-4 min-[420px]:p-6 md:p-8 lg:p-9"
    }
}

function getThumbImageClasses(variant: ProductGalleryVariant): string {
    switch (variant) {
        case "framed-photo":
            return "object-cover"
        case "macro-upper":
            return "object-contain p-1.5 scale-[1.35] -translate-y-[8%]"
        case "macro-lower":
            return "object-contain p-1.5 scale-[1.3] translate-y-[8%]"
        case "blueprint":
            return "object-contain p-2 scale-90"
        case "hero":
        default:
            return "object-contain p-1.5 md:p-2"
    }
}

export default function ProductGallery() {
    const { detail, pricing, activeSku, selectedSizeId, selectedSize } = useProductDetail()
    const { product, gallery } = detail
    const locale = useLocale()
    const dir = getLocaleDirection(locale)
    const t = useTranslations("product.gallery")
    const tHeader = useTranslations("product.header")
    const tVariants = useTranslations("product.variants")
    const tQuick = useTranslations("product.quickSpecs")

    const swiperRef = useRef<SwiperType | null>(null)
    const dragRef = useRef<DragState | null>(null)

    const [activeIndex, setActiveIndex] = useState(0)
    const [isZoomed, setIsZoomed] = useState(false)
    const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 })
    const [spotlightPos, setSpotlightPos] = useState({ x: 50, y: 50 })

    const activeSlide = gallery[activeIndex] ?? gallery[0]
    const hasDiscount = product.inStock && Boolean(pricing.discountPercent && pricing.discountPercent > 0)
    const dimensionsLabel = tVariants(`sizes.${selectedSizeId}.dimensions`)
    const weightLabel = `${selectedSize.weightKg} ${tQuick("weightUnit")}`

    useEffect(() => {
        if (swiperRef.current) {
            swiperRef.current.allowTouchMove = !isZoomed
        }
    }, [isZoomed])

    useEffect(() => {
        if (!isZoomed) return undefined

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setIsZoomed(false)
                setZoomOrigin({ x: 50, y: 50 })
            }
        }

        window.addEventListener("keydown", handleKeyDown)
        return () => window.removeEventListener("keydown", handleKeyDown)
    }, [isZoomed])

    const resetZoom = () => {
        setIsZoomed(false)
        setZoomOrigin({ x: 50, y: 50 })
    }

    const toggleZoomButton = () => {
        if (isZoomed) {
            resetZoom()
        } else {
            setZoomOrigin({ x: 50, y: 50 })
            setIsZoomed(true)
        }
    }

    const goToSlide = (index: number) => {
        const normalized = (index + gallery.length) % gallery.length
        resetZoom()
        setActiveIndex(normalized)
        swiperRef.current?.slideTo(normalized)
    }

    const handleSlidePointerDown = (event: PointerEvent<HTMLDivElement>) => {
        if (event.button !== 0 && event.pointerType === "mouse") return

        dragRef.current = {
            pointerId: event.pointerId,
            pointerType: event.pointerType,
            startX: event.clientX,
            startY: event.clientY,
            lastX: event.clientX,
            lastY: event.clientY,
            moved: false,
        }

        if (isZoomed && event.pointerType !== "mouse") {
            event.currentTarget.setPointerCapture(event.pointerId)
        }
    }

    const handleSlidePointerMove = (event: PointerEvent<HTMLDivElement>) => {
        const rect = event.currentTarget.getBoundingClientRect()
        const relX = clampPercent(((event.clientX - rect.left) / rect.width) * 100)
        const relY = clampPercent(((event.clientY - rect.top) / rect.height) * 100)

        if (event.pointerType === "mouse") {
            setSpotlightPos({ x: relX, y: relY })
        }

        const drag = dragRef.current
        if (drag && drag.pointerId === event.pointerId) {
            if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) >= TAP_THRESHOLD_PX) {
                drag.moved = true
            }

            if (isZoomed && event.pointerType !== "mouse") {
                const deltaX = ((event.clientX - drag.lastX) / rect.width) * 100
                const deltaY = ((event.clientY - drag.lastY) / rect.height) * 100
                drag.lastX = event.clientX
                drag.lastY = event.clientY

                setZoomOrigin(prev => ({
                    x: clampPercent(prev.x - deltaX * 1.15),
                    y: clampPercent(prev.y - deltaY * 1.15),
                }))
                return
            }
        }

        if (isZoomed && event.pointerType === "mouse") {
            setZoomOrigin({ x: relX, y: relY })
        }
    }

    const handleSlidePointerUp = (event: PointerEvent<HTMLDivElement>) => {
        const drag = dragRef.current
        dragRef.current = null

        if (isZoomed && event.pointerType !== "mouse" && event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId)
        }

        if (!drag || drag.pointerId !== event.pointerId || drag.moved) return

        const rect = event.currentTarget.getBoundingClientRect()
        const tapX = clampPercent(((event.clientX - rect.left) / rect.width) * 100)
        const tapY = clampPercent(((event.clientY - rect.top) / rect.height) * 100)

        if (isZoomed) {
            resetZoom()
        } else {
            setZoomOrigin({ x: tapX, y: tapY })
            setIsZoomed(true)
        }
    }

    const handleSlidePointerCancel = (event: PointerEvent<HTMLDivElement>) => {
        dragRef.current = null
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId)
        }
    }

    return (
        <div className="flex min-w-0 flex-col gap-y-2.5 md:gap-y-3">
            <div className="group/stage relative isolate aspect-[4/3] w-full overflow-hidden rounded-sm
                            border border-primary/15 bg-primary-10/70
                            md:aspect-[16/9] md:max-h-92 lg:aspect-[11/10] lg:max-h-none"
            >
                <span aria-hidden="true"
                      style={{
                          background: `radial-gradient(24rem circle at ${spotlightPos.x}% ${spotlightPos.y}%, color-mix(in srgb, var(--accent) 18%, transparent), transparent 72%)`,
                      }}
                      className="pointer-events-none absolute inset-0 -z-10 hidden transition-opacity
                                 duration-300 lg:block"
                />

                <div className="pointer-events-none absolute top-2.5 start-2.5 z-20 flex flex-wrap
                                items-center gap-1.5 md:top-3.5 md:start-3.5"
                >
                    {!product.inStock && (
                        <span className="rounded-sm border border-danger/40 bg-primary-10/95
                                         px-2 py-0.5 text-xs leading-tight font-bold text-danger"
                        >
                            {tHeader("outOfStock")}
                        </span>
                    )}

                    {hasDiscount && pricing.discountPercent && (
                        <span dir="ltr"
                              className="rounded-sm bg-accent px-2.5 py-1 text-xs leading-none
                                         font-extrabold text-b tabular-nums
                                         shadow-[0_8px_18px_-6px_color-mix(in_srgb,var(--accent)_70%,transparent)]"
                        >
                            -{pricing.discountPercent}%
                        </span>
                    )}

                    {product.inStock && product.isNew && (
                        <span className="inline-flex items-center gap-x-1 rounded-sm border
                                         border-accent/40 bg-primary-10/95 px-2.5 py-1 text-xs
                                         leading-none font-bold text-accent"
                        >
                            <Sparkles aria-hidden="true" className="size-3" />
                            {tHeader("newRelease")}
                        </span>
                    )}
                </div>

                <div className="absolute top-2.5 end-2.5 z-20 flex items-center gap-x-1.5 md:top-3.5 md:end-3.5">
                    <button type="button"
                            aria-label={isZoomed ? t("zoomOut") : t("zoomIn")}
                            aria-pressed={isZoomed}
                            onClick={toggleZoomButton}
                            className={`inline-flex h-8.5 cursor-pointer items-center gap-x-1.5 rounded-sm
                                        border px-2.5 text-xs font-bold backdrop-blur-md
                                        transition-all duration-200 focus-visible:ring-2
                                        focus-visible:ring-accent/25 focus-visible:outline-none md:h-9
                                        ${isZoomed
                                            ? "border-accent bg-accent text-b"
                                            : "border-primary/25 bg-primary-10/95 text-primary hover:border-accent hover:text-accent"
                                        }`}
                    >
                        {isZoomed ? (
                            <>
                                <ZoomOut aria-hidden="true" className="size-4 shrink-0" />
                                <span dir="ltr" className="tabular-nums">2.2×</span>
                            </>
                        ) : (
                            <ZoomIn aria-hidden="true" className="size-4 shrink-0" />
                        )}
                    </button>
                </div>

                <Swiper
                    key={dir}
                    dir={dir}
                    modules={galleryModules}
                    slidesPerView={1}
                    speed={400}
                    keyboard={{ enabled: true }}
                    onSwiper={instance => {
                        swiperRef.current = instance
                    }}
                    onSlideChange={instance => {
                        resetZoom()
                        setActiveIndex(instance.activeIndex)
                    }}
                    a11y={{ containerMessage: t("sliderLabel") }}
                    className="h-full w-full"
                >
                    {gallery.map((slide, index) => {
                        const slideZoomed = isZoomed && index === activeIndex

                        return (
                            <SwiperSlide key={slide.id} className="relative h-full w-full">
                                <div onPointerDown={handleSlidePointerDown}
                                     onPointerMove={handleSlidePointerMove}
                                     onPointerUp={handleSlidePointerUp}
                                     onPointerCancel={handleSlidePointerCancel}
                                     className={`relative h-full w-full overflow-hidden select-none
                                                 ${slideZoomed
                                                     ? "cursor-zoom-out touch-none"
                                                     : "cursor-zoom-in touch-pan-y"
                                                 }`}
                                >
                                    {slide.variant === "blueprint" && (
                                        <span aria-hidden="true"
                                              className="pointer-events-none absolute inset-0 opacity-35
                                                         bg-[linear-gradient(to_right,color-mix(in_srgb,var(--accent)_20%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_srgb,var(--accent)_20%,transparent)_1px,transparent_1px)]
                                                         bg-[size:1.75rem_1.75rem]"
                                        />
                                    )}

                                    {slide.variant !== "framed-photo" && (
                                        <span aria-hidden="true"
                                              className={`pointer-events-none absolute inset-x-8 bottom-3 h-3/5
                                                          transition-opacity duration-300
                                                          ${slide.variant === "macro-lower"
                                                              ? "opacity-70 bg-[radial-gradient(ellipse_at_50%_75%,var(--accent)_0%,var(--accent-shades-30)_48%,transparent_78%)]"
                                                              : "opacity-55 bg-[radial-gradient(ellipse_at_50%_72%,var(--accent)_0%,var(--accent-shades-20)_40%,transparent_76%)]"
                                                          }`}
                                        />
                                    )}

                                    <div style={slideZoomed ? { transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%` } : undefined}
                                         className={`relative h-full w-full transition-transform duration-200 ease-out
                                                     ${slideZoomed ? "scale-[2.2]" : "scale-100"}
                                                     ${!product.inStock ? "opacity-60 saturate-50" : ""}`}
                                    >
                                        {slide.variant === "framed-photo" ? (
                                            <div className="relative h-full w-full p-3.5 min-[420px]:p-5 md:p-6">
                                                <div className="relative h-full w-full overflow-hidden rounded-sm
                                                                border border-primary/25 shadow-lg"
                                                >
                                                    <Image
                                                        src={slide.src}
                                                        alt={slide.alt}
                                                        fill
                                                        draggable={false}
                                                        priority={index === 0}
                                                        sizes="(min-width: 64rem) 45vw, 94vw"
                                                        className="object-cover"
                                                    />
                                                </div>
                                            </div>
                                        ) : (
                                            <Image
                                                src={slide.src}
                                                alt={slide.alt}
                                                fill
                                                draggable={false}
                                                priority={index === 0}
                                                sizes="(min-width: 64rem) 45vw, 94vw"
                                                className={`drop-shadow-[0_18px_28px_color-mix(in_srgb,var(--b)_55%,transparent)]
                                                            ${getStageImageClasses(slide.variant)}`}
                                            />
                                        )}
                                    </div>

                                    {slide.variant === "blueprint" && !slideZoomed && (
                                        <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 z-10
                                                        flex flex-wrap items-center justify-between gap-1.5
                                                        md:inset-x-3.5 md:bottom-3.5"
                                        >
                                            <span dir="ltr"
                                                  className="rounded-xs border border-accent/40 bg-primary-10/95
                                                             px-2 py-0.5 text-xs font-bold text-accent tabular-nums"
                                            >
                                                {activeSku}
                                            </span>
                                            <span className="rounded-xs border border-primary/25 bg-primary-10/95
                                                             px-2 py-0.5 text-xs font-semibold text-primary-90"
                                            >
                                                {dimensionsLabel} · {weightLabel}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </SwiperSlide>
                        )
                    })}
                </Swiper>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-sm border
                            border-primary/10 bg-primary-10/60 px-3 py-2"
            >
                <div className="flex min-w-0 items-center gap-x-2.5">
                    <div aria-hidden="true" className="flex shrink-0 items-center gap-x-1">
                        {gallery.map((slide, idx) => (
                            <span key={slide.id}
                                  className={`h-1.5 rounded-full transition-all duration-300
                                              ${idx === activeIndex
                                                  ? "w-5 bg-accent"
                                                  : "w-1.5 bg-primary/25"
                                              }`}
                            />
                        ))}
                    </div>

                    <span className="truncate text-xs font-bold text-primary-90">
                        {t(`angles.${activeSlide.angle}`)}
                    </span>
                </div>

                <div className="flex shrink-0 items-center gap-x-1.5">
                    <span dir="ltr"
                          className="me-1 text-xs font-bold text-primary-70 tabular-nums"
                    >
                        {t("counter", { current: activeIndex + 1, total: gallery.length })}
                    </span>

                    <button type="button"
                            aria-label={t("prevImage")}
                            onClick={() => goToSlide(activeIndex - 1)}
                            className="grid size-7.5 cursor-pointer place-items-center rounded-sm border
                                       border-primary/25 bg-primary-20/60 text-primary transition-colors
                                       duration-200 hover:border-accent hover:bg-accent hover:text-b
                                       focus-visible:ring-2 focus-visible:ring-accent/25
                                       focus-visible:outline-none"
                    >
                        <ChevronLeft aria-hidden="true" className="size-4 rtl:rotate-180" />
                    </button>

                    <button type="button"
                            aria-label={t("nextImage")}
                            onClick={() => goToSlide(activeIndex + 1)}
                            className="grid size-7.5 cursor-pointer place-items-center rounded-sm border
                                       border-primary/25 bg-primary-20/60 text-primary transition-colors
                                       duration-200 hover:border-accent hover:bg-accent hover:text-b
                                       focus-visible:ring-2 focus-visible:ring-accent/25
                                       focus-visible:outline-none"
                    >
                        <ChevronRight aria-hidden="true" className="size-4 rtl:rotate-180" />
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-4 gap-2 md:gap-2.5">
                {gallery.map((slide, index) => {
                    const isActive = index === activeIndex
                    const angleTitle = t(`angles.${slide.angle}`)

                    return (
                        <button key={slide.id}
                                type="button"
                                aria-label={t("thumbnailAria", { index: index + 1, angle: angleTitle })}
                                aria-pressed={isActive}
                                onClick={() => goToSlide(index)}
                                className={`group/thumb relative aspect-[4/3] w-full cursor-pointer
                                            overflow-hidden rounded-sm border transition-all duration-200
                                            focus-visible:ring-2 focus-visible:ring-accent/25
                                            focus-visible:outline-none
                                            ${isActive
                                                ? "border-accent bg-accent/10 ring-1 ring-accent/25"
                                                : "border-primary/15 bg-primary-10/60 opacity-75 hover:border-primary/40 hover:opacity-100"
                                            }`}
                        >
                            {slide.variant === "blueprint" && (
                                <span aria-hidden="true"
                                      className="pointer-events-none absolute inset-0 opacity-35
                                                 bg-[linear-gradient(to_right,color-mix(in_srgb,var(--accent)_22%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_srgb,var(--accent)_22%,transparent)_1px,transparent_1px)]
                                                 bg-[size:0.75rem_0.75rem]"
                                />
                            )}

                            <Image
                                src={slide.src}
                                alt={slide.alt}
                                fill
                                draggable={false}
                                sizes="(min-width: 1024px) 11vw, 23vw"
                                className={`transition-transform duration-300 group-hover/thumb:scale-105
                                            ${getThumbImageClasses(slide.variant)}`}
                            />

                            <span aria-hidden="true"
                                  className={`absolute inset-x-0 bottom-0 h-0.5 transition-opacity duration-200
                                              ${isActive ? "bg-accent opacity-100" : "opacity-0"}`}
                            />
                        </button>
                    )
                })}
            </div>
        </div>
    )
}
