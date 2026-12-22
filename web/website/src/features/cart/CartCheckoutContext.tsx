"use client"

import { createContext, useContext, useMemo, useState } from "react"
import type { ReactNode } from "react"
import { useSelectedLayoutSegment } from "next/navigation"
import type { Address } from "@/features/account/model"
import { getLocalePriceConfig } from "@/features/products/price-range"
import {
    buildStoreProducts,
    type ProductColorId,
    type ProductsCatalogMeta,
} from "@/features/products/products"
import { useRouter } from "@/i18n/navigation"
import type { AppLocale } from "@/i18n/routing"
import type { MenuCategory } from "@/lib/menuCategories"
import {
    calculateCartTotals,
    emptyInternationalInquiryInfo,
    emptyIranCheckoutInfo,
    findCouponDefinition,
    resolveCartItems,
    validateInternationalInquiryInfo,
    validateIranCheckoutInfo,
    type CartTotals,
    type CheckoutRegion,
    type CouponDefinition,
    type InternationalFieldErrorKey,
    type InternationalInquiryInfo,
    type IranCheckoutFieldErrorKey,
    type IranCheckoutInfo,
    type PaymentGatewayId,
    type ResolvedCartItem,
    type ShippingMethodId,
} from "./model"
import { useCheckoutRegion } from "./region"
import {
    clearCartItems,
    loadSampleCartItems,
    removeCartItem,
    setCartItemQty,
    useCartLines,
} from "./store"

export type CheckoutStepKey = "cart" | "information" | "payment"

export type CartOrderReceiptData = {
    kind: CheckoutRegion,
    referenceCode: string,
    items: ResolvedCartItem[],
    totals: CartTotals,
    recipientName: string,
    contactSummary: string,
    destinationSummary: string,
    gatewayId?: PaymentGatewayId,
    shippingId?: ShippingMethodId,
}

type CouponFeedback =
    | { type: "applied", code: string, percent: number }
    | { type: "invalid" }
    | { type: "empty" }
    | null

type CartCheckoutContextValue = {
    locale: AppLocale,
    step: CheckoutStepKey,
    region: CheckoutRegion,
    items: ResolvedCartItem[],
    totals: CartTotals,
    couponInput: string,
    setCouponInput: (value: string) => void,
    appliedCoupon: CouponDefinition | null,
    couponFeedback: CouponFeedback,
    applyCoupon: (explicitCode?: string) => void,
    removeCoupon: () => void,
    iranInfo: IranCheckoutInfo,
    iranErrors: Partial<Record<keyof IranCheckoutInfo, IranCheckoutFieldErrorKey>>,
    updateIranField: (field: keyof IranCheckoutInfo, value: string) => void,
    selectedSavedAddressId: string | null,
    applySavedAddress: (address: Address) => void,
    intlInfo: InternationalInquiryInfo,
    intlErrors: Partial<Record<keyof InternationalInquiryInfo, InternationalFieldErrorKey>>,
    updateIntlField: (field: keyof InternationalInquiryInfo, value: string) => void,
    hasFormErrorBanner: boolean,
    selectedGateway: PaymentGatewayId,
    setSelectedGateway: (id: PaymentGatewayId) => void,
    selectedShipping: ShippingMethodId,
    setSelectedShipping: (id: ShippingMethodId) => void,
    receipt: CartOrderReceiptData | null,
    dismissReceipt: () => void,
    handlePrimaryAction: () => void,
    setItemQuantity: (lineId: string, nextQty: number, maxStock: number) => void,
    deleteItem: (lineId: string) => void,
    loadSampleCart: () => void,
}

const CartCheckoutContext = createContext<CartCheckoutContextValue | null>(null)

function generateReferenceCode(prefix: string): string {
    const buffer = new Uint32Array(1)
    if (typeof crypto !== "undefined" && crypto.getRandomValues) {
        crypto.getRandomValues(buffer)
    } else {
        buffer[0] = Math.floor(Math.random() * 90000) + 10000
    }
    const digits = String((buffer[0] % 90000) + 10000)
    return `${prefix}-${digits}`
}

function focusFirstInvalidField(fieldName: string | undefined) {
    if (!fieldName || typeof document === "undefined") return
    const target = document.querySelector<HTMLElement>(`[data-cart-field="${fieldName}"]`)
    if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "center" })
        target.focus()
    }
}

type CartCheckoutProviderProps = {
    categories: MenuCategory[],
    catalogMeta: ProductsCatalogMeta,
    locale: AppLocale,
    children: ReactNode,
}

export function CartCheckoutProvider(
    {
        categories,
        catalogMeta,
        locale,
        children,
    }: CartCheckoutProviderProps
) {
    const router = useRouter()
    const segment = useSelectedLayoutSegment()
    const lines = useCartLines()
    const region = useCheckoutRegion()

    const step: CheckoutStepKey = segment === "information"
        ? "information"
        : segment === "payment"
            ? "payment"
            : "cart"

    const [couponInput, setCouponInputState] = useState("")
    const [appliedCoupon, setAppliedCoupon] = useState<CouponDefinition | null>(null)
    const [couponFeedback, setCouponFeedback] = useState<CouponFeedback>(null)

    const [iranInfo, setIranInfo] = useState<IranCheckoutInfo>(emptyIranCheckoutInfo)
    const [iranErrors, setIranErrors] = useState<Partial<Record<keyof IranCheckoutInfo, IranCheckoutFieldErrorKey>>>({})
    const [selectedSavedAddressId, setSelectedSavedAddressId] = useState<string | null>(null)

    const [intlInfo, setIntlInfo] = useState<InternationalInquiryInfo>(emptyInternationalInquiryInfo)
    const [intlErrors, setIntlErrors] = useState<Partial<Record<keyof InternationalInquiryInfo, InternationalFieldErrorKey>>>({})

    const [hasFormErrorBanner, setHasFormErrorBanner] = useState(false)
    const [selectedGateway, setSelectedGateway] = useState<PaymentGatewayId>("saman")
    const [selectedShipping, setSelectedShipping] = useState<ShippingMethodId>("express")
    const [receipt, setReceipt] = useState<CartOrderReceiptData | null>(null)

    const colorLabels = useMemo(
        () => Object.fromEntries(catalogMeta.colors.map(item => [item.id, item.label])) as Record<ProductColorId, string>,
        [catalogMeta.colors]
    )

    const productsById = useMemo(() => {
        const ids = new Set(lines.map(item => item.productId))
        if (ids.size === 0) return new Map()
        const built = buildStoreProducts(categories, catalogMeta, locale, ids)
        return new Map(built.map(product => [product.id, product]))
    }, [categories, catalogMeta, lines, locale])

    const items = useMemo(
        () => resolveCartItems(lines, productsById, colorLabels, locale),
        [colorLabels, lines, locale, productsById]
    )

    const priceConfig = getLocalePriceConfig(locale)

    const totals = useMemo(
        () => calculateCartTotals(
            items,
            appliedCoupon,
            locale,
            catalogMeta.currencyUnit,
            priceConfig.currencyPosition
        ),
        [appliedCoupon, catalogMeta.currencyUnit, items, locale, priceConfig.currencyPosition]
    )

    const setCouponInput = (value: string) => {
        setCouponInputState(value)
        if (couponFeedback && couponFeedback.type !== "applied") {
            setCouponFeedback(null)
        }
    }

    const applyCoupon = (explicitCode?: string) => {
        const raw = explicitCode ?? couponInput
        if (!raw.trim()) {
            setCouponFeedback({ type: "empty" })
            return
        }

        const matched = findCouponDefinition(raw)
        if (!matched) {
            setCouponFeedback({ type: "invalid" })
            return
        }

        setAppliedCoupon(matched)
        setCouponInputState(matched.code)
        setCouponFeedback({ type: "applied", code: matched.code, percent: matched.percent })
    }

    const removeCoupon = () => {
        setAppliedCoupon(null)
        setCouponInputState("")
        setCouponFeedback(null)
    }

    const updateIranField = (field: keyof IranCheckoutInfo, value: string) => {
        setIranInfo(current => ({ ...current, [field]: value }))
        setSelectedSavedAddressId(null)
        if (iranErrors[field]) {
            setIranErrors(current => ({ ...current, [field]: undefined }))
        }
        if (hasFormErrorBanner) setHasFormErrorBanner(false)
    }

    const applySavedAddress = (address: Address) => {
        setSelectedSavedAddressId(address.id)
        setIranInfo(current => ({
            ...current,
            fullName: address.recipientName || current.fullName,
            phone: address.phone || current.phone,
            province: current.province || address.city,
            city: address.city || current.city,
            postalCode: address.postalCode || current.postalCode,
            address: address.line1 || current.address,
        }))
        setIranErrors({})
        setHasFormErrorBanner(false)
    }

    const updateIntlField = (field: keyof InternationalInquiryInfo, value: string) => {
        setIntlInfo(current => ({ ...current, [field]: value }))
        if (intlErrors[field]) {
            setIntlErrors(current => ({ ...current, [field]: undefined }))
        }
        if (hasFormErrorBanner) setHasFormErrorBanner(false)
    }

    const handlePrimaryAction = () => {
        if (items.length === 0) return

        if (step === "cart") {
            router.push("/cart/information/")
            return
        }

        if (step === "information") {
            if (region === "iran") {
                const validationErrors = validateIranCheckoutInfo(iranInfo)
                const errorKeys = Object.keys(validationErrors) as (keyof IranCheckoutInfo)[]

                if (errorKeys.length > 0) {
                    setIranErrors(validationErrors)
                    setHasFormErrorBanner(true)
                    focusFirstInvalidField(errorKeys[0])
                    return
                }

                setIranErrors({})
                setHasFormErrorBanner(false)
                router.push("/cart/payment/")
                return
            }

            const validationErrors = validateInternationalInquiryInfo(intlInfo)
            const errorKeys = Object.keys(validationErrors) as (keyof InternationalInquiryInfo)[]

            if (errorKeys.length > 0) {
                setIntlErrors(validationErrors)
                setHasFormErrorBanner(true)
                focusFirstInvalidField(errorKeys[0])
                return
            }

            setIntlErrors({})
            setHasFormErrorBanner(false)

            const submittedReceipt: CartOrderReceiptData = {
                kind: "international",
                referenceCode: generateReferenceCode("APS-REQ"),
                items: [...items],
                totals: { ...totals },
                recipientName: intlInfo.fullName.trim(),
                contactSummary: `${intlInfo.email.trim()} · ${intlInfo.phone.trim()}`,
                destinationSummary: [
                    intlInfo.country.trim(),
                    intlInfo.city.trim(),
                    intlInfo.address.trim(),
                    intlInfo.postalCode.trim(),
                ].filter(Boolean).join(" — "),
            }

            setReceipt(submittedReceipt)
            clearCartItems()
            setAppliedCoupon(null)
            setCouponInputState("")
            setCouponFeedback(null)
            if (typeof window !== "undefined") {
                window.scrollTo({ top: 0, behavior: "smooth" })
            }
            return
        }

        if (step === "payment") {
            if (region === "international") {
                router.replace("/cart/information/")
                return
            }

            const validationErrors = validateIranCheckoutInfo(iranInfo)
            if (Object.keys(validationErrors).length > 0) {
                setIranErrors(validationErrors)
                setHasFormErrorBanner(true)
                router.replace("/cart/information/")
                return
            }

            const submittedReceipt: CartOrderReceiptData = {
                kind: "iran",
                referenceCode: generateReferenceCode("AP"),
                items: [...items],
                totals: { ...totals },
                recipientName: iranInfo.fullName.trim(),
                contactSummary: iranInfo.landline.trim()
                    ? `${iranInfo.phone.trim()} · ${iranInfo.landline.trim()}`
                    : iranInfo.phone.trim(),
                destinationSummary: [
                    iranInfo.province.trim(),
                    iranInfo.city.trim(),
                    iranInfo.address.trim(),
                    iranInfo.postalCode.trim(),
                ].filter(Boolean).join("، "),
                gatewayId: selectedGateway,
                shippingId: selectedShipping,
            }

            setReceipt(submittedReceipt)
            clearCartItems()
            setAppliedCoupon(null)
            setCouponInputState("")
            setCouponFeedback(null)
            if (typeof window !== "undefined") {
                window.scrollTo({ top: 0, behavior: "smooth" })
            }
        }
    }

    const dismissReceipt = () => {
        setReceipt(null)
    }

    const loadSampleCart = () => {
        setReceipt(null)
        loadSampleCartItems()
    }

    return (
        <CartCheckoutContext.Provider
            value={{
                locale,
                step,
                region,
                items,
                totals,
                couponInput,
                setCouponInput,
                appliedCoupon,
                couponFeedback,
                applyCoupon,
                removeCoupon,
                iranInfo,
                iranErrors,
                updateIranField,
                selectedSavedAddressId,
                applySavedAddress,
                intlInfo,
                intlErrors,
                updateIntlField,
                hasFormErrorBanner,
                selectedGateway,
                setSelectedGateway,
                selectedShipping,
                setSelectedShipping,
                receipt,
                dismissReceipt,
                handlePrimaryAction,
                setItemQuantity: setCartItemQty,
                deleteItem: removeCartItem,
                loadSampleCart,
            }}
        >
            {children}
        </CartCheckoutContext.Provider>
    )
}

export function useCartCheckout(): CartCheckoutContextValue {
    const context = useContext(CartCheckoutContext)
    if (!context) {
        throw new Error("useCartCheckout must be used within CartCheckoutProvider")
    }
    return context
}
