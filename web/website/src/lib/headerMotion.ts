import { mountAmbient } from "@/lib/headerAmbient"
import { mountPulse } from "@/lib/headerPulse"

const DESKTOP_QUERY = "(min-width: 1024px)"
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)"

export function startHeaderMotion(container: HTMLElement, ambientSvg: SVGSVGElement) {
    const header = container.closest("header")

    if (!header) return undefined

    const desktop = window.matchMedia(DESKTOP_QUERY)
    const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY)
    let frame = 0
    let lastWidth = Math.round(container.getBoundingClientRect().width)
    let stopAmbient = () => {}
    let stopTargets = () => {}

    const rebuildAmbient = () => {
        stopAmbient()
        stopAmbient = () => {}

        if (reducedMotion.matches) return

        stopAmbient = mountAmbient(ambientSvg, container, header, !desktop.matches)
    }

    const rebuildTargets = () => {
        stopTargets()
        stopTargets = () => {}

        if (reducedMotion.matches) return

        stopTargets = mountPulse(header, desktop.matches ? ".header-tab" : ".circuit-target", desktop.matches)
    }

    const scheduleAmbient = () => {
        cancelAnimationFrame(frame)
        frame = requestAnimationFrame(rebuildAmbient)
    }

    const handleModeChange = () => {
        lastWidth = Math.round(container.getBoundingClientRect().width)
        rebuildTargets()
        scheduleAmbient()
    }

    const observer = new ResizeObserver((entries) => {
        for (const entry of entries) {
            if (entry.target !== container) continue

            const width = Math.round(entry.contentRect.width)

            if (Math.abs(width - lastWidth) >= 2) {
                lastWidth = width
                scheduleAmbient()
            }
        }
    })

    rebuildTargets()
    rebuildAmbient()
    observer.observe(container)
    desktop.addEventListener("change", handleModeChange)
    reducedMotion.addEventListener("change", handleModeChange)

    return () => {
        cancelAnimationFrame(frame)
        observer.disconnect()
        desktop.removeEventListener("change", handleModeChange)
        reducedMotion.removeEventListener("change", handleModeChange)
        stopAmbient()
        stopTargets()
    }
}
