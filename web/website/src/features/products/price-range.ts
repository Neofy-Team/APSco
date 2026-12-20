import type { AppLocale } from "@/i18n/routing"

export type PriceRange = {
    min: number,
    max: number,
}

export type CurrencyPosition = "prefix" | "suffix"

export type LocalePriceConfig = {
    locale: AppLocale,
    numberLocale: string,
    sliderMin: number,
    sliderMax: number,
    sliderStep: number,
    unitScale: number,
    maxAmount: number,
    amountStep: number,
    tomanMultiplier: number,
    currencyPosition: CurrencyPosition,
}

const PERSIAN_TOMAN_SCALE = 5000
const MILLION = 1_000_000

const LOCALE_PRICE_CONFIGS: Record<AppLocale, LocalePriceConfig> = {
    fa: {
        locale: "fa",
        numberLocale: "fa-IR",
        sliderMin: 0,
        sliderMax: 10,
        sliderStep: 0.5,
        unitScale: MILLION,
        maxAmount: 10 * MILLION,
        amountStep: 500_000,
        tomanMultiplier: PERSIAN_TOMAN_SCALE,
        currencyPosition: "suffix",
    },
    en: {
        locale: "en",
        numberLocale: "en-US",
        sliderMin: 0,
        sliderMax: 2000,
        sliderStep: 50,
        unitScale: 1,
        maxAmount: 2000,
        amountStep: 50,
        tomanMultiplier: 1,
        currencyPosition: "prefix",
    },
    de: {
        locale: "de",
        numberLocale: "de-DE",
        sliderMin: 0,
        sliderMax: 2000,
        sliderStep: 50,
        unitScale: 1,
        maxAmount: 2000,
        amountStep: 50,
        tomanMultiplier: 1,
        currencyPosition: "suffix",
    },
    ar: {
        locale: "ar",
        numberLocale: "en-US",
        sliderMin: 0,
        sliderMax: 2000,
        sliderStep: 50,
        unitScale: 1,
        maxAmount: 2000,
        amountStep: 50,
        tomanMultiplier: 1,
        currencyPosition: "suffix",
    },
}

function clamp(value: number, low: number, high: number): number {
    return Math.min(Math.max(value, low), high)
}

export function getLocalePriceConfig(locale: AppLocale): LocalePriceConfig {
    return LOCALE_PRICE_CONFIGS[locale] ?? LOCALE_PRICE_CONFIGS.en
}

export function getDefaultSliderRange(locale: AppLocale): PriceRange {
    const config = getLocalePriceConfig(locale)
    return {
        min: config.sliderMin,
        max: config.sliderMax,
    }
}

export function convertBaseUsdToLocaleAmount(baseUsd: number, locale: AppLocale): number {
    if (locale === "fa") {
        return Math.round((baseUsd * PERSIAN_TOMAN_SCALE) / 50_000) * 50_000
    }

    if (locale === "de") {
        return Math.round((baseUsd * 0.95) / 5) * 5
    }

    return baseUsd
}

export function normalizeQueryPriceForLocale(rawValue: number | undefined, locale: AppLocale): number | undefined {
    if (rawValue === undefined || !Number.isFinite(rawValue) || rawValue <= 0) {
        return undefined
    }

    const config = getLocalePriceConfig(locale)
    let adjusted = rawValue

    if (locale === "fa" && rawValue <= 2000) {
        adjusted = rawValue * PERSIAN_TOMAN_SCALE
    } else if (locale !== "fa" && rawValue > 2000) {
        adjusted = Math.round(rawValue / PERSIAN_TOMAN_SCALE / config.amountStep) * config.amountStep
    }

    if (adjusted <= 0) {
        return undefined
    }

    return clamp(adjusted, 0, config.maxAmount)
}

export function sliderRangeFromAmounts(
    minPrice: number | undefined,
    maxPrice: number | undefined,
    locale: AppLocale
): PriceRange {
    const config = getLocalePriceConfig(locale)
    const minSlider = minPrice !== undefined
        ? clamp(
            Math.round((minPrice / config.unitScale) / config.sliderStep) * config.sliderStep,
            config.sliderMin,
            config.sliderMax - config.sliderStep
        )
        : config.sliderMin

    const maxSlider = maxPrice !== undefined
        ? clamp(
            Math.round((maxPrice / config.unitScale) / config.sliderStep) * config.sliderStep,
            Math.min(config.sliderMax, minSlider + config.sliderStep),
            config.sliderMax
        )
        : config.sliderMax

    return {
        min: minSlider,
        max: Math.max(maxSlider, minSlider + config.sliderStep),
    }
}

export function amountsFromSliderRange(
    range: PriceRange,
    locale: AppLocale
): { minPrice?: number, maxPrice?: number } {
    const config = getLocalePriceConfig(locale)
    const minPrice = range.min > config.sliderMin
        ? Math.round(range.min * config.unitScale)
        : undefined
    const maxPrice = range.max < config.sliderMax
        ? Math.round(range.max * config.unitScale)
        : undefined

    return { minPrice, maxPrice }
}

export function extractNumericDigits(raw: string): string {
    return raw
        .replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 1776))
        .replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 1632))
        .replace(/\D/g, "")
}

export function withManualMinAmount(range: PriceRange, amount: number, locale: AppLocale): PriceRange {
    const config = getLocalePriceConfig(locale)
    const nextSliderMin = clamp(
        amount / config.unitScale,
        config.sliderMin,
        range.max - config.sliderStep
    )

    return {
        ...range,
        min: Math.round(nextSliderMin / config.sliderStep) * config.sliderStep,
    }
}

export function withManualMaxAmount(range: PriceRange, amount: number, locale: AppLocale): PriceRange {
    const config = getLocalePriceConfig(locale)
    const nextSliderMax = clamp(
        amount / config.unitScale,
        range.min + config.sliderStep,
        config.sliderMax
    )

    return {
        ...range,
        max: Math.round(nextSliderMax / config.sliderStep) * config.sliderStep,
    }
}

export function formatLocalizedNumber(value: number, locale: AppLocale): string {
    const config = getLocalePriceConfig(locale)
    return new Intl.NumberFormat(config.numberLocale).format(value)
}

export function formatSliderBoundLabel(
    sliderValue: number,
    locale: AppLocale,
    currencyUnit: string,
    millionUnit: string
): string {
    const config = getLocalePriceConfig(locale)
    const plus = sliderValue >= config.sliderMax ? "+" : ""

    if (locale === "fa") {
        const formatted = new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 1 }).format(sliderValue)
        return sliderValue === 0 ? formatted : `${formatted}${plus} ${millionUnit}`
    }

    const formatted = formatLocalizedNumber(Math.round(sliderValue), locale)
    return config.currencyPosition === "prefix"
        ? `${currencyUnit}${formatted}${plus}`
        : `${formatted}${plus} ${currencyUnit}`
}
