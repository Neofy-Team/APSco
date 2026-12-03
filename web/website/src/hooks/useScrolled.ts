import { useSyncExternalStore } from "react"

function subscribe(callback: () => void) {
    window.addEventListener("scroll", callback, { passive: true })

    return () => window.removeEventListener("scroll", callback)
}

export default function useScrolled(offset: number) {
    return useSyncExternalStore(
        subscribe,
        () => window.scrollY > offset,
        () => false,
    )
}
