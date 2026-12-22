"use client"

import { useSyncExternalStore } from "react"
import type { ProductSizeId } from "@/features/product/product-detail"
import type { ProductColorId } from "@/features/products/products"
import {
    SAMPLE_CART_ITEMS,
    buildCartLineId,
    decodeCartItems,
    getRawCartCount,
    removeCartLineItem,
    updateCartLineQuantity,
    upsertCartLine,
    type CartLineItem,
} from "./model"

const STORAGE_KEY = "apsco-cart-v1"
const SERVER_ITEMS: readonly CartLineItem[] = []
const listeners = new Set<() => void>()

let cachedItems: CartLineItem[] | undefined

function persistItems(items: CartLineItem[]) {
    cachedItems = items
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
        void 0
    }
    listeners.forEach(listener => listener())
}

function readSnapshot(): readonly CartLineItem[] {
    if (typeof window === "undefined") return SERVER_ITEMS

    if (cachedItems === undefined) {
        try {
            const raw = window.localStorage.getItem(STORAGE_KEY)
            const decoded = decodeCartItems(raw)
            if (decoded === null) {
                cachedItems = [...SAMPLE_CART_ITEMS]
                window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cachedItems))
            } else {
                cachedItems = decoded
            }
        } catch {
            cachedItems = [...SAMPLE_CART_ITEMS]
        }
    }

    return cachedItems
}

function subscribe(listener: () => void) {
    listeners.add(listener)

    const handleStorage = (event: StorageEvent) => {
        if (event.key === STORAGE_KEY || event.key === null) {
            try {
                const decoded = decodeCartItems(window.localStorage.getItem(STORAGE_KEY))
                cachedItems = decoded ?? []
            } catch {
                cachedItems = []
            }
            listener()
        }
    }

    window.addEventListener("storage", handleStorage)
    return () => {
        listeners.delete(listener)
        window.removeEventListener("storage", handleStorage)
    }
}

export function useCartLines(): readonly CartLineItem[] {
    return useSyncExternalStore(subscribe, readSnapshot, () => SERVER_ITEMS)
}

export function useCartTotalCount(): number {
    const lines = useCartLines()
    return getRawCartCount(lines)
}

export function useProductLineCartCount(
    productId: string,
    colorId: ProductColorId,
    sizeId: ProductSizeId
): number {
    const lines = useCartLines()
    const lineId = buildCartLineId(productId, colorId, sizeId)
    return lines.find(item => item.lineId === lineId)?.quantity ?? 0
}

export function addCartItem(input: {
    productId: string,
    colorId: ProductColorId,
    sizeId: ProductSizeId,
    quantity: number,
    maxStock?: number,
}) {
    const current = [...readSnapshot()]
    persistItems(upsertCartLine(current, input))
}

export function setCartItemQty(lineId: string, nextQuantity: number, maxStock?: number) {
    const current = [...readSnapshot()]
    persistItems(updateCartLineQuantity(current, lineId, nextQuantity, maxStock))
}

export function removeCartItem(lineId: string) {
    const current = [...readSnapshot()]
    persistItems(removeCartLineItem(current, lineId))
}

export function clearCartItems() {
    persistItems([])
}

export function loadSampleCartItems() {
    persistItems([...SAMPLE_CART_ITEMS])
}
