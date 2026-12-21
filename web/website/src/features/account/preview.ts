import type { ProductItem } from "@/features/products/products"
import type { OrderStatus } from "./model"

type SampleOrder = {
    id: string,
    productId: string,
    date: string,
    status: OrderStatus,
    tracking?: string,
}

export type PreviewOrder = SampleOrder & { product: ProductItem, name: string }

export const sampleOrders: SampleOrder[] = [
    { id: "AP-10482", productId: "espresso-machines-1-v1", date: "2026-12-18", status: "shipped", tracking: "APS-4205-10482" },
    { id: "AP-10475", productId: "learning-kits-1-v2", date: "2026-12-16", status: "paid" },
    { id: "AP-10461", productId: "medical-equipment-1-v1", date: "2026-12-15", status: "awaiting_payment" },
    { id: "AP-10399", productId: "speakers-1-v2", date: "2026-11-28", status: "expired" },
    { id: "AP-10362", productId: "industrial-devices-1-v1", date: "2026-11-10", status: "shipped", tracking: "APS-4103-10362" },
]

export const notices = [
    { id: "sent", orderId: "AP-10482", date: "2026-12-19" },
    { id: "payment", orderId: "AP-10475", date: "2026-12-16" },
    { id: "pending", orderId: "AP-10461", date: "2026-12-15" },
    { id: "expired", orderId: "AP-10399", date: "2026-11-29" },
] as const

export function getPreviewOrders(products: Map<string, ProductItem>): PreviewOrder[] {
    return sampleOrders.flatMap(order => {
        const product = products.get(order.productId)
        return product ? [{ ...order, product, name: product.subcategoryTitle }] : []
    })
}

export function unreadCount(read: string[]) {
    return notices.filter(notice => !read.includes(notice.id)).length
}
