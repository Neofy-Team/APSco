import type { ProductSizeId } from "@/features/product/product-detail"
import type { CurrencyPosition } from "@/features/products/price-range"
import type { ProductColorId, ProductItem } from "@/features/products/products"
import type { AppLocale } from "@/i18n/routing"

export type CheckoutRegion = "iran" | "international"

export type PaymentGatewayId = "saman" | "mellat" | "zarinpal"

export type ShippingMethodId = "express" | "freight" | "pickup"

export type CartLineItem = {
    lineId: string,
    productId: string,
    colorId: ProductColorId,
    sizeId: ProductSizeId,
    quantity: number,
}

export type ResolvedCartItem = {
    lineId: string,
    product: ProductItem,
    colorId: ProductColorId,
    colorLabel: string,
    sizeId: ProductSizeId,
    sku: string,
    weightKg: number,
    quantity: number,
    maxQuantity: number,
    unitPrice: number,
    unitOriginalPrice: number | null,
    unitSavings: number,
    lineTotal: number,
    lineOriginalTotal: number | null,
    lineSavings: number,
    unitPriceFormatted: string,
    unitOriginalPriceFormatted: string | null,
    lineTotalFormatted: string,
    lineOriginalTotalFormatted: string | null,
}

export type CouponDefinition = {
    code: string,
    percent: number,
}

export type CartTotals = {
    itemCount: number,
    lineCount: number,
    rawSubtotal: number,
    itemsSubtotal: number,
    productDiscountTotal: number,
    couponCode: string | null,
    couponPercent: number,
    couponDiscountTotal: number,
    totalSavings: number,
    payableTotal: number,
    currencyUnit: string,
    currencyPosition: CurrencyPosition,
    rawSubtotalFormatted: string,
    itemsSubtotalFormatted: string,
    productDiscountFormatted: string,
    couponDiscountFormatted: string,
    totalSavingsFormatted: string,
    payableTotalFormatted: string,
}

export type IranCheckoutInfo = {
    fullName: string,
    phone: string,
    province: string,
    city: string,
    postalCode: string,
    landline: string,
    address: string,
    notes: string,
}

export type InternationalInquiryInfo = {
    fullName: string,
    email: string,
    phone: string,
    company: string,
    country: string,
    city: string,
    postalCode: string,
    address: string,
    notes: string,
}

export type IranCheckoutFieldErrorKey =
    | "required"
    | "badPhone"
    | "badPostalCode"
    | "badLandline"

export type InternationalFieldErrorKey =
    | "required"
    | "badEmail"
    | "badPhone"

const VALID_COLORS = new Set<string>(["black", "white", "silver", "graphite", "blue"])
const VALID_SIZES = new Set<string>(["standard", "extended", "pro-kit"])

const COLOR_SKU_CODES: Record<ProductColorId, string> = {
    black: "BLK",
    white: "WHT",
    silver: "SLV",
    graphite: "GRP",
    blue: "BLU",
}

const SIZE_SPECS: Record<ProductSizeId, { skuSuffix: string, priceMultiplier: number, weightMultiplier: number }> = {
    "standard": { skuSuffix: "STD", priceMultiplier: 1, weightMultiplier: 1 },
    "extended": { skuSuffix: "EXT", priceMultiplier: 1.18, weightMultiplier: 1.28 },
    "pro-kit": { skuSuffix: "PRO", priceMultiplier: 1.36, weightMultiplier: 1.55 },
}

const NUMBER_LOCALES: Record<AppLocale, string> = {
    fa: "fa-IR",
    en: "en-US",
    de: "de-DE",
    ar: "en-US",
}

export const PAYMENT_GATEWAY_IDS: readonly PaymentGatewayId[] = ["saman", "mellat", "zarinpal"]

export const SHIPPING_METHOD_IDS: readonly ShippingMethodId[] = ["express", "freight", "pickup"]

export const AVAILABLE_COUPONS: readonly CouponDefinition[] = [
    { code: "APSCO10", percent: 10 },
    { code: "APSCO20", percent: 20 },
]

export const SAMPLE_CART_ITEMS: readonly CartLineItem[] = [
    {
        lineId: "espresso-machines-2-v4::white::extended",
        productId: "espresso-machines-2-v4",
        colorId: "white",
        sizeId: "extended",
        quantity: 1,
    },
    {
        lineId: "learning-kits-2-v1::graphite::standard",
        productId: "learning-kits-2-v1",
        colorId: "graphite",
        sizeId: "standard",
        quantity: 2,
    },
]

export const emptyIranCheckoutInfo: IranCheckoutInfo = {
    fullName: "",
    phone: "",
    province: "",
    city: "",
    postalCode: "",
    landline: "",
    address: "",
    notes: "",
}

export const emptyInternationalInquiryInfo: InternationalInquiryInfo = {
    fullName: "",
    email: "",
    phone: "",
    company: "",
    country: "",
    city: "",
    postalCode: "",
    address: "",
    notes: "",
}

export function normalizeDigits(raw: string): string {
    return raw
        .replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 1776))
        .replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 1632))
}

export function resolveRegionFromCountryCode(rawCode: unknown): CheckoutRegion | null {
    if (typeof rawCode !== "string") return null
    const cleaned = rawCode.trim().toUpperCase()
    if (!/^[A-Z]{2}$/.test(cleaned)) return null
    return cleaned === "IR" ? "iran" : "international"
}

export function formatCartNumber(value: number, locale: AppLocale): string {
    return new Intl.NumberFormat(NUMBER_LOCALES[locale] ?? "en-US").format(value)
}

export function roundCartAmount(amount: number, locale: AppLocale): number {
    if (amount <= 0) return 0
    if (locale === "fa") {
        return Math.round(amount / 50_000) * 50_000
    }
    return Math.round(amount / 5) * 5
}

export function formatMoneyDisplay(
    formattedAmount: string,
    currencyUnit: string,
    currencyPosition: CurrencyPosition
): string {
    return currencyPosition === "prefix"
        ? `${currencyUnit}${formattedAmount}`
        : `${formattedAmount} ${currencyUnit}`
}

export function buildCartLineId(
    productId: string,
    colorId: ProductColorId,
    sizeId: ProductSizeId
): string {
    return `${productId}::${colorId}::${sizeId}`
}

export function decodeCartItems(raw: string | null): CartLineItem[] | null {
    if (raw === null) return null

    try {
        const parsed = JSON.parse(raw)
        if (!Array.isArray(parsed)) return []

        const items: CartLineItem[] = []

        for (const entry of parsed) {
            if (typeof entry !== "object" || entry === null) continue
            const productId = Reflect.get(entry, "productId")
            const colorId = Reflect.get(entry, "colorId")
            const sizeId = Reflect.get(entry, "sizeId")
            const quantity = Reflect.get(entry, "quantity")

            if (
                typeof productId === "string" &&
                productId.trim().length > 0 &&
                typeof colorId === "string" &&
                VALID_COLORS.has(colorId) &&
                typeof sizeId === "string" &&
                VALID_SIZES.has(sizeId) &&
                typeof quantity === "number" &&
                Number.isInteger(quantity) &&
                quantity >= 1
            ) {
                const typedColor = colorId as ProductColorId
                const typedSize = sizeId as ProductSizeId
                const lineId = buildCartLineId(productId, typedColor, typedSize)
                const existing = items.find(item => item.lineId === lineId)

                if (existing) {
                    existing.quantity = Math.min(99, existing.quantity + quantity)
                } else {
                    items.push({
                        lineId,
                        productId,
                        colorId: typedColor,
                        sizeId: typedSize,
                        quantity: Math.min(99, quantity),
                    })
                }
            }
        }

        return items
    } catch {
        return []
    }
}

export function upsertCartLine(
    items: readonly CartLineItem[],
    input: {
        productId: string,
        colorId: ProductColorId,
        sizeId: ProductSizeId,
        quantity: number,
        maxStock?: number,
    }
): CartLineItem[] {
    const addedQty = Math.max(1, Math.floor(input.quantity))
    const cap = input.maxStock && input.maxStock > 0 ? input.maxStock : 99
    const lineId = buildCartLineId(input.productId, input.colorId, input.sizeId)
    const exists = items.some(item => item.lineId === lineId)

    if (!exists) {
        return [
            ...items,
            {
                lineId,
                productId: input.productId,
                colorId: input.colorId,
                sizeId: input.sizeId,
                quantity: Math.min(cap, addedQty),
            },
        ]
    }

    return items.map(item =>
        item.lineId === lineId
            ? { ...item, quantity: Math.min(cap, item.quantity + addedQty) }
            : item
    )
}

export function updateCartLineQuantity(
    items: readonly CartLineItem[],
    lineId: string,
    nextQuantity: number,
    maxStock?: number
): CartLineItem[] {
    if (nextQuantity < 1) {
        return items.filter(item => item.lineId !== lineId)
    }

    const cap = maxStock && maxStock > 0 ? maxStock : 99
    const clamped = Math.min(cap, Math.floor(nextQuantity))

    return items.map(item =>
        item.lineId === lineId
            ? { ...item, quantity: clamped }
            : item
    )
}

export function removeCartLineItem(items: readonly CartLineItem[], lineId: string): CartLineItem[] {
    return items.filter(item => item.lineId !== lineId)
}

export function getRawCartCount(items: readonly CartLineItem[]): number {
    return items.reduce((sum, item) => sum + item.quantity, 0)
}

export function findCouponDefinition(rawCode: string): CouponDefinition | null {
    const normalized = normalizeDigits(rawCode).trim().toUpperCase()
    if (!normalized) return null
    return AVAILABLE_COUPONS.find(coupon => coupon.code === normalized) ?? null
}

function estimateBaseWeight(productId: string): number {
    let hash = 0
    for (let index = 0; index < productId.length; index++) {
        hash = (hash * 31 + productId.charCodeAt(index)) % 997
    }
    return Number((1.6 + ((hash % 24) * 0.25)).toFixed(2))
}

export function resolveCartItems(
    lines: readonly CartLineItem[],
    productsById: ReadonlyMap<string, ProductItem>,
    colorLabels: Record<ProductColorId, string>,
    locale: AppLocale
): ResolvedCartItem[] {
    const resolved: ResolvedCartItem[] = []

    for (const line of lines) {
        const product = productsById.get(line.productId)
        if (!product || !product.inStock) continue

        const resolvedColor = product.colors.includes(line.colorId)
            ? line.colorId
            : product.primaryColor
        const sizeSpec = SIZE_SPECS[line.sizeId] ?? SIZE_SPECS.standard
        const maxQuantity = Math.max(1, product.stockCount)
        const quantity = Math.min(Math.max(1, line.quantity), maxQuantity)

        const unitPrice = sizeSpec.priceMultiplier === 1
            ? product.price
            : roundCartAmount(product.price * sizeSpec.priceMultiplier, locale)

        const unitOriginalPrice = product.originalPrice
            ? sizeSpec.priceMultiplier === 1
                ? product.originalPrice
                : roundCartAmount(product.originalPrice * sizeSpec.priceMultiplier, locale)
            : null

        const unitSavings = unitOriginalPrice && unitOriginalPrice > unitPrice
            ? unitOriginalPrice - unitPrice
            : 0

        const lineTotal = unitPrice * quantity
        const lineOriginalTotal = unitOriginalPrice ? unitOriginalPrice * quantity : null
        const lineSavings = unitSavings * quantity
        const sku = `${product.code}-${COLOR_SKU_CODES[resolvedColor]}-${sizeSpec.skuSuffix}`
        const weightKg = Number((estimateBaseWeight(product.id) * sizeSpec.weightMultiplier).toFixed(2))

        resolved.push({
            lineId: line.lineId,
            product,
            colorId: resolvedColor,
            colorLabel: colorLabels[resolvedColor] ?? resolvedColor,
            sizeId: line.sizeId,
            sku,
            weightKg,
            quantity,
            maxQuantity,
            unitPrice,
            unitOriginalPrice,
            unitSavings,
            lineTotal,
            lineOriginalTotal,
            lineSavings,
            unitPriceFormatted: formatCartNumber(unitPrice, locale),
            unitOriginalPriceFormatted: unitOriginalPrice ? formatCartNumber(unitOriginalPrice, locale) : null,
            lineTotalFormatted: formatCartNumber(lineTotal, locale),
            lineOriginalTotalFormatted: lineOriginalTotal ? formatCartNumber(lineOriginalTotal, locale) : null,
        })
    }

    return resolved
}

export function calculateCartTotals(
    items: readonly ResolvedCartItem[],
    coupon: CouponDefinition | null,
    locale: AppLocale,
    defaultCurrencyUnit: string,
    defaultCurrencyPosition: CurrencyPosition
): CartTotals {
    const currencyUnit = items[0]?.product.currencyUnit ?? defaultCurrencyUnit
    const currencyPosition = items[0]?.product.currencyPosition ?? defaultCurrencyPosition

    let itemCount = 0
    let rawSubtotal = 0
    let itemsSubtotal = 0

    for (const item of items) {
        itemCount += item.quantity
        itemsSubtotal += item.lineTotal
        rawSubtotal += item.lineOriginalTotal ?? item.lineTotal
    }

    const productDiscountTotal = Math.max(0, rawSubtotal - itemsSubtotal)
    const couponPercent = coupon?.percent ?? 0
    const rawCouponAmount = couponPercent > 0
        ? (itemsSubtotal * couponPercent) / 100
        : 0
    const couponDiscountTotal = couponPercent > 0
        ? Math.min(itemsSubtotal, locale === "fa" ? roundCartAmount(rawCouponAmount, locale) : Math.round(rawCouponAmount))
        : 0

    const totalSavings = productDiscountTotal + couponDiscountTotal
    const payableTotal = Math.max(0, itemsSubtotal - couponDiscountTotal)

    return {
        itemCount,
        lineCount: items.length,
        rawSubtotal,
        itemsSubtotal,
        productDiscountTotal,
        couponCode: coupon?.code ?? null,
        couponPercent,
        couponDiscountTotal,
        totalSavings,
        payableTotal,
        currencyUnit,
        currencyPosition,
        rawSubtotalFormatted: formatCartNumber(rawSubtotal, locale),
        itemsSubtotalFormatted: formatCartNumber(itemsSubtotal, locale),
        productDiscountFormatted: formatCartNumber(productDiscountTotal, locale),
        couponDiscountFormatted: formatCartNumber(couponDiscountTotal, locale),
        totalSavingsFormatted: formatCartNumber(totalSavings, locale),
        payableTotalFormatted: formatCartNumber(payableTotal, locale),
    }
}

function isValidCheckoutPhone(raw: string): boolean {
    const cleaned = normalizeDigits(raw).trim().replace(/[\s()-]/g, "")
    return /^\+?\d{7,15}$/.test(cleaned)
}

export function validateIranCheckoutInfo(
    info: IranCheckoutInfo
): Partial<Record<keyof IranCheckoutInfo, IranCheckoutFieldErrorKey>> {
    const errors: Partial<Record<keyof IranCheckoutInfo, IranCheckoutFieldErrorKey>> = {}

    if (!info.fullName.trim()) errors.fullName = "required"

    const phone = normalizeDigits(info.phone).trim()
    if (!phone) errors.phone = "required"
    else if (!isValidCheckoutPhone(phone)) errors.phone = "badPhone"

    if (!info.province.trim()) errors.province = "required"
    if (!info.city.trim()) errors.city = "required"

    const postal = normalizeDigits(info.postalCode).trim().replace(/[\s-]/g, "")
    if (!postal) errors.postalCode = "required"
    else if (!/^\d{10}$/.test(postal)) errors.postalCode = "badPostalCode"

    const landline = normalizeDigits(info.landline).trim().replace(/[\s()-]/g, "")
    if (landline && !/^\+?\d{7,15}$/.test(landline)) {
        errors.landline = "badLandline"
    }

    if (!info.address.trim()) errors.address = "required"

    return errors
}

export function validateInternationalInquiryInfo(
    info: InternationalInquiryInfo
): Partial<Record<keyof InternationalInquiryInfo, InternationalFieldErrorKey>> {
    const errors: Partial<Record<keyof InternationalInquiryInfo, InternationalFieldErrorKey>> = {}

    if (!info.fullName.trim()) errors.fullName = "required"

    const email = normalizeDigits(info.email).trim()
    if (!email) errors.email = "required"
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "badEmail"

    const phone = normalizeDigits(info.phone).trim()
    if (!phone) errors.phone = "required"
    else if (!isValidCheckoutPhone(phone)) errors.phone = "badPhone"

    if (!info.country.trim()) errors.country = "required"
    if (!info.city.trim()) errors.city = "required"
    if (!info.address.trim()) errors.address = "required"

    return errors
}
