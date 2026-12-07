import { mountAmbient } from "@/lib/headerAmbient"
import { mountPulse } from "@/lib/headerPulse"

const DESKTOP_QUERY = "(min-width: 1024px)"
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)"
const HEIGHT_SETTLE_MS = 260

export function startHeaderMotion(container: HTMLElement, ambientSvg: SVGSVGElement) {
    const header = container.closest("header")

    if (!header) return undefined

    const desktop = window.matchMedia(DESKTOP_QUERY)
    const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY)
    let active = true
    let frame = 0
    let heightTimer = 0
    let lastWidth = -1
    let lastHeight = -1
    let stop = () => {}

    const rebuild = () => {
        stop()
        stop = () => {}

        if (reducedMotion.matches) return

        const stopAmbient = mountAmbient(ambientSvg, container, header, !desktop.matches)
        const stopTargets = mountPulse(header, desktop.matches ? ".header-tab" : ".circuit-target")

        stop = () => {
            stopAmbient()
            stopTargets()
        }
    }

    const schedule = () => {
        window.clearTimeout(heightTimer)
        cancelAnimationFrame(frame)
        frame = requestAnimationFrame(rebuild)
    }

    const observer = new ResizeObserver((entries) => {
        let immediate = false
        let delayed = false

        entries.forEach((entry) => {
            if (entry.target !== container) {
                immediate = true
                return
            }

            const width = Math.round(entry.contentRect.width)
            const height = Math.round(entry.contentRect.height)

            if (width !== lastWidth) {
                lastWidth = width
                lastHeight = height
                immediate = true
            } else if (height !== lastHeight) {
                lastHeight = height
                delayed = true
            }
        })

        if (immediate) {
            schedule()
        } else if (delayed) {
            window.clearTimeout(heightTimer)
            heightTimer = window.setTimeout(schedule, HEIGHT_SETTLE_MS)
        }
    })

    const watched = [
        container,
        ...header.querySelectorAll(".circuit-obstacle, .circuit-target, .header-tab"),
    ]

    watched.forEach((element) => observer.observe(element))
    desktop.addEventListener("change", schedule)
    reducedMotion.addEventListener("change", schedule)
    document.fonts.ready.then(() => {
        if (active) schedule()
    })

    return () => {
        active = false
        window.clearTimeout(heightTimer)
        cancelAnimationFrame(frame)
        observer.disconnect()
        desktop.removeEventListener("change", schedule)
        reducedMotion.removeEventListener("change", schedule)
        stop()
    }
}
