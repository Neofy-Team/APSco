export const errorKinds = {
    "404": "notFound",
    "401": "unauthorized",
    "403": "forbidden",
    "429": "limit",
    "500": "server",
    "503": "unavailable",
    offline: "offline",
    general: "general",
} as const

export type ErrorKind = keyof typeof errorKinds

export const kinds = Object.keys(errorKinds) as ErrorKind[]

export function hasSiteLayout(kind: ErrorKind) {
    return kind === "401" || kind === "403" || kind === "404"
}
