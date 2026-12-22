"use client"

import { useSyncExternalStore } from "react"
import { resolveRegionFromCountryCode, type CheckoutRegion } from "./model"

const DETECTED_KEY = "apsco-checkout-detected-region-v1"
const SERVER_REGION: CheckoutRegion = "iran"
const RECHECK_COOLDOWN_MS = 3000
const REQUEST_TIMEOUT_MS = 3500

type GeoEndpoint = {
    url: string,
    extract: (payload: Record<string, unknown>) => unknown,
}

const GEO_ENDPOINTS: readonly GeoEndpoint[] = [
    {
        url: "https://api.country.is/",
        extract: payload => payload.country,
    },
    {
        url: "https://get.geojs.io/v1/ip/country.json",
        extract: payload => payload.country,
    },
    {
        url: "https://ipwho.is/",
        extract: payload => (payload.success === false ? null : payload.country_code),
    },
]

const regionListeners = new Set<() => void>()
let clientRegion: CheckoutRegion | undefined
let inFlightCheck: Promise<void> | null = null
let lastCheckTimestamp = 0
let watchersAttached = false

function detectFallbackRegionByEnvironment(): CheckoutRegion {
    if (typeof window === "undefined") return "iran"

    try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
        if (tz === "Asia/Tehran") return "iran"
    } catch {
        void 0
    }

    return "international"
}

function readCachedRegion(): CheckoutRegion | null {
    if (typeof window === "undefined") return null
    try {
        const raw = window.sessionStorage.getItem(DETECTED_KEY)
        if (raw === "iran" || raw === "international") return raw
    } catch {
        return null
    }
    return null
}

function writeCachedRegion(value: CheckoutRegion) {
    if (typeof window === "undefined") return
    try {
        window.sessionStorage.setItem(DETECTED_KEY, value)
    } catch {
        void 0
    }
}

function emitRegion(next: CheckoutRegion) {
    if (clientRegion === next) return
    clientRegion = next
    regionListeners.forEach(listener => listener())
}

async function probeEndpoint(
    endpoint: GeoEndpoint,
    sharedSignal: AbortSignal
): Promise<CheckoutRegion> {
    const controller = new AbortController()
    const onSharedAbort = () => controller.abort()
    sharedSignal.addEventListener("abort", onSharedAbort, { once: true })

    const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

    try {
        const response = await fetch(endpoint.url, {
            signal: controller.signal,
            cache: "no-store",
            headers: { Accept: "application/json" },
        })

        if (!response.ok) {
            throw new Error("geo_http_error")
        }

        const payload = (await response.json()) as Record<string, unknown>
        const region = resolveRegionFromCountryCode(endpoint.extract(payload))
        if (!region) {
            throw new Error("geo_invalid_payload")
        }

        return region
    } finally {
        window.clearTimeout(timeoutId)
        sharedSignal.removeEventListener("abort", onSharedAbort)
    }
}

export function refreshCheckoutRegion(force = false): Promise<void> {
    if (typeof window === "undefined") return Promise.resolve()
    if (inFlightCheck) return inFlightCheck

    const now = Date.now()
    if (!force && lastCheckTimestamp > 0 && now - lastCheckTimestamp < RECHECK_COOLDOWN_MS) {
        return Promise.resolve()
    }

    lastCheckTimestamp = now
    const raceController = new AbortController()

    inFlightCheck = Promise.any(
        GEO_ENDPOINTS.map(endpoint => probeEndpoint(endpoint, raceController.signal))
    )
        .then(detected => {
            raceController.abort()
            writeCachedRegion(detected)
            emitRegion(detected)
        })
        .catch(() => {
            if (readCachedRegion() === null) {
                const fallback = detectFallbackRegionByEnvironment()
                writeCachedRegion(fallback)
                emitRegion(fallback)
            }
        })
        .finally(() => {
            inFlightCheck = null
        })

    return inFlightCheck
}

function attachNetworkWatchers() {
    if (watchersAttached || typeof window === "undefined") return
    watchersAttached = true

    window.addEventListener("focus", () => {
        void refreshCheckoutRegion(false)
    })

    window.addEventListener("online", () => {
        void refreshCheckoutRegion(true)
    })

    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") {
            void refreshCheckoutRegion(false)
        }
    })
}

function getClientSnapshot(): CheckoutRegion {
    if (typeof window === "undefined") return SERVER_REGION

    if (clientRegion === undefined) {
        clientRegion = readCachedRegion() ?? detectFallbackRegionByEnvironment()
        attachNetworkWatchers()
        void refreshCheckoutRegion(true)
    }

    return clientRegion
}

function subscribeRegion(listener: () => void) {
    regionListeners.add(listener)
    return () => {
        regionListeners.delete(listener)
    }
}

export function useCheckoutRegion(): CheckoutRegion {
    return useSyncExternalStore(subscribeRegion, getClientSnapshot, () => SERVER_REGION)
}
