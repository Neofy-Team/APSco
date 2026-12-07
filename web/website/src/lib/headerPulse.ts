import { playWave } from "@/lib/headerMotionShared"

const PULSE_CYCLE = 5200
const FIRST_DELAY = 1200
const STAGGER = 320

export function mountPulse(header: Element, selector: string) {
    const elements = Array.from(header.querySelectorAll<HTMLElement>(selector)).filter(
        (element) => element.offsetParent !== null,
    )
    const animations = elements.map((element, index) => playWave(element, PULSE_CYCLE, FIRST_DELAY + index * STAGGER))

    return () => animations.forEach((animation) => animation.cancel())
}
