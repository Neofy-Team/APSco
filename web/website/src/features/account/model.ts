export type Profile = {
    name: string,
    email: string,
    phone: string,
}

export type Address = {
    id: string,
    recipientName: string,
    phone: string,
    city: string,
    countryCode: string,
    line1: string,
    postalCode: string,
}

export type Panel = {
    profile: Profile,
    addresses: Address[],
    favorites: string[],
    read: string[],
}

export const emptyPanel: Panel = {
    profile: { name: "", phone: "", email: "" },
    addresses: [],
    favorites: [],
    read: [],
}

function hasFields(value: unknown, fields: string[]) {
    return typeof value === "object" && value !== null
        && fields.every(key => typeof Reflect.get(value, key) === "string")
}

function isStringList(value: unknown) {
    return Array.isArray(value) && value.every(item => typeof item === "string")
}

export function decodePanel(raw: string | null): Panel {
    if (!raw) return emptyPanel
    try {
        const panel = JSON.parse(raw)
        const fields = ["id", "recipientName", "phone", "city", "countryCode", "line1", "postalCode"]
        if (hasFields(panel?.profile, Object.keys(emptyPanel.profile))
            && Array.isArray(panel.addresses) && panel.addresses.every((item: unknown) => hasFields(item, fields))
            && isStringList(panel.favorites) && isStringList(panel.read)) {
            return panel
        }
    } catch {
        return emptyPanel
    }
    return emptyPanel
}

export function toggleFavorite(panel: Panel, id: string): Panel {
    const favorites = panel.favorites.includes(id)
        ? panel.favorites.filter(item => item !== id)
        : [id, ...panel.favorites]

    return { ...panel, favorites }
}

export function saveAddress(panel: Panel, address: Address): Panel {
    const addresses = panel.addresses.some(item => item.id === address.id)
        ? panel.addresses.map(item => item.id === address.id ? address : item)
        : [...panel.addresses, address]

    return { ...panel, addresses }
}

export function removeAddress(panel: Panel, id: string): Panel {
    return { ...panel, addresses: panel.addresses.filter(item => item.id !== id) }
}

export const orderStatuses = ["awaiting_payment", "paid", "shipped", "expired"] as const
export type OrderStatus = typeof orderStatuses[number]

export function filterOrders<T extends { id: string, name: string, status: OrderStatus }>(
    orders: T[],
    status: OrderStatus | "all",
    query: string
) {
    const search = query.trim().toLowerCase()
    return orders.filter(order =>
        (status === "all" || order.status === status)
        && (order.id.toLowerCase().includes(search) || order.name.toLowerCase().includes(search))
    )
}
