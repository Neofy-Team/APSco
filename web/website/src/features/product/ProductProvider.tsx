"use client"

import { createContext, useContext, useMemo, useState, useSyncExternalStore } from "react"
import type { ReactNode } from "react"
import { addCartItem, useProductLineCartCount } from "@/features/cart/store"
import { formatLocalizedNumber } from "@/features/products/price-range"
import type { ProductColorId } from "@/features/products/products"
import type { AppLocale } from "@/i18n/routing"
import {
    PRODUCT_COLOR_SKU_CODES,
    roundPriceForLocale,
    type ProductDetailData,
    type ProductSizeId,
    type ProductSizeOption,
} from "./product-detail"

type ProductPricing = {
    unitPrice: number,
    unitOriginalPrice: number | null,
    unitSavings: number,
    totalPrice: number,
    totalOriginalPrice: number | null,
    unitPriceFormatted: string,
    unitOriginalPriceFormatted: string | null,
    unitSavingsFormatted: string | null,
    totalPriceFormatted: string,
    totalOriginalPriceFormatted: string | null,
    discountPercent: number | null,
}

type ProductContextValue = {
    detail: ProductDetailData,
    locale: AppLocale,
    selectedColor: ProductColorId,
    setSelectedColor: (color: ProductColorId) => void,
    selectedSizeId: ProductSizeId,
    selectedSize: ProductSizeOption,
    setSelectedSizeId: (size: ProductSizeId) => void,
    activeSku: string,
    pricing: ProductPricing,
    quantity: number,
    setQuantity: (qty: number) => void,
    cartCount: number,
    addToCart: () => void,
    isWishlisted: boolean,
    toggleWishlist: () => void,
}

const ProductContext = createContext<ProductContextValue | null>(null)
const wishlistListeners = new Set<() => void>()

function subscribeWishlist(listener: () => void) {
    wishlistListeners.add(listener)

    const handleStorage = (event: StorageEvent) => {
        if (event.key === "apsco-wishlist" || event.key === null) {
            listener()
        }
    }

    window.addEventListener("storage", handleStorage)
    return () => {
        wishlistListeners.delete(listener)
        window.removeEventListener("storage", handleStorage)
    }
}

function readStoredWishlist(productId: string): boolean {
    if (typeof window === "undefined") return false
    try {
        const raw = window.localStorage.getItem("apsco-wishlist")
        if (!raw) return false
        const parsed = JSON.parse(raw)
        return Array.isArray(parsed) && parsed.includes(productId)
    } catch {
        return false
    }
}

function writeStoredWishlist(productId: string, nextValue: boolean) {
    if (typeof window === "undefined") return
    try {
        const raw = window.localStorage.getItem("apsco-wishlist")
        const parsed = raw ? JSON.parse(raw) : []
        const list = Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : []
        const updated = nextValue
            ? Array.from(new Set([...list, productId]))
            : list.filter(item => item !== productId)
        window.localStorage.setItem("apsco-wishlist", JSON.stringify(updated))
        wishlistListeners.forEach(listener => listener())
    } catch {
        return
    }
}

const getWishlistServerSnapshot = () => false

type ProductProviderProps = {
    detail: ProductDetailData,
    locale: AppLocale,
    children: ReactNode,
}

export function ProductProvider({ detail, locale, children }: ProductProviderProps) {
    const { product, sizeOptions } = detail
    const [selectedColor, setSelectedColor] = useState<ProductColorId>(product.primaryColor)
    const [selectedSizeId, setSelectedSizeId] = useState<ProductSizeId>(sizeOptions[0].id)
    const [quantity, setQuantityState] = useState(1)
    const cartCount = useProductLineCartCount(product.id, selectedColor, selectedSizeId)

    const isWishlisted = useSyncExternalStore(
        subscribeWishlist,
        () => readStoredWishlist(product.id),
        getWishlistServerSnapshot
    )

    const selectedSize = useMemo(
        () => sizeOptions.find(option => option.id === selectedSizeId) ?? sizeOptions[0],
        [sizeOptions, selectedSizeId]
    )

    const activeSku = `${product.code}-${PRODUCT_COLOR_SKU_CODES[selectedColor]}-${selectedSize.skuSuffix}`

    const pricing = useMemo<ProductPricing>(() => {
        const multiplier = selectedSize.priceMultiplier
        const unitPrice = multiplier === 1
            ? product.price
            : roundPriceForLocale(product.price * multiplier, locale)

        const unitOriginalPrice = product.originalPrice
            ? multiplier === 1
                ? product.originalPrice
                : roundPriceForLocale(product.originalPrice * multiplier, locale)
            : null

        const unitSavings = unitOriginalPrice && unitOriginalPrice > unitPrice
            ? unitOriginalPrice - unitPrice
            : 0

        const totalPrice = unitPrice * quantity
        const totalOriginalPrice = unitOriginalPrice ? unitOriginalPrice * quantity : null

        return {
            unitPrice,
            unitOriginalPrice,
            unitSavings,
            totalPrice,
            totalOriginalPrice,
            unitPriceFormatted: formatLocalizedNumber(unitPrice, locale),
            unitOriginalPriceFormatted: unitOriginalPrice ? formatLocalizedNumber(unitOriginalPrice, locale) : null,
            unitSavingsFormatted: unitSavings > 0 ? formatLocalizedNumber(unitSavings, locale) : null,
            totalPriceFormatted: formatLocalizedNumber(totalPrice, locale),
            totalOriginalPriceFormatted: totalOriginalPrice ? formatLocalizedNumber(totalOriginalPrice, locale) : null,
            discountPercent: product.discountPercent,
        }
    }, [locale, product.discountPercent, product.originalPrice, product.price, quantity, selectedSize.priceMultiplier])

    const setQuantity = (nextQty: number) => {
        const maxQty = Math.max(1, product.stockCount)
        const clamped = Math.min(Math.max(1, nextQty), maxQty)
        setQuantityState(clamped)
    }

    const addToCart = () => {
        if (!product.inStock) return
        addCartItem({
            productId: product.id,
            colorId: selectedColor,
            sizeId: selectedSizeId,
            quantity,
            maxStock: product.stockCount,
        })
    }

    const toggleWishlist = () => {
        writeStoredWishlist(product.id, !isWishlisted)
    }

    return (
        <ProductContext.Provider
            value={{
                detail,
                locale,
                selectedColor,
                setSelectedColor,
                selectedSizeId,
                selectedSize,
                setSelectedSizeId,
                activeSku,
                pricing,
                quantity,
                setQuantity,
                cartCount,
                addToCart,
                isWishlisted,
                toggleWishlist,
            }}
        >
            {children}
        </ProductContext.Provider>
    )
}

export function useProductDetail(): ProductContextValue {
    const ctx = useContext(ProductContext)
    if (!ctx) {
        throw new Error("useProductDetail must be used inside ProductProvider")
    }
    return ctx
}
