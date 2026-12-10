import { WAVE_TIME, playWave } from "@/lib/headerMotionShared"

const PULSE_CYCLE = 5200
const FIRST_DELAY = 1200
const STAGGER = 320
const pulseCompletionMap = new WeakMap<Element, number>()

export const PULSE_READY_EVENT = "header:pulse-ready"

export function getPulseCompletionTime(header: Element) {
    return pulseCompletionMap.get(header) ?? null
}

export function mountPulse(header: Element, selector: string, notifyReady = false) {
    const elements = Array.from(header.querySelectorAll<HTMLElement>(selector)).filter(
        (element) => element.offsetParent !== null,
    )
    const animations = elements.map((element, index) => playWave(element, PULSE_CYCLE, FIRST_DELAY + index * STAGGER))

    if (notifyReady && elements.length > 0) {
        const duration = FIRST_DELAY + (elements.length - 1) * STAGGER + WAVE_TIME
        const completionAt = performance.now() + duration

        pulseCompletionMap.set(header, completionAt)
        header.dispatchEvent(new CustomEvent(PULSE_READY_EVENT, { detail: { completionAt } }))
    }

    return () => animations.forEach((animation) => animation.cancel())
}
