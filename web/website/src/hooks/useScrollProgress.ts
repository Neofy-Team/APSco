import { useEffect } from "react"
import type { RefObject } from "react"

type ScrollProgressOptions = {
    enter?: number,
    exit?: number,
    smoothing?: number,
}

function smoothstep(value: number) {
    return value * value * (3 - 2 * value)
}

export default function useScrollProgress(
    ref: RefObject<HTMLElement | null>,
    {
        enter = 1,
        exit = 0.55,
        smoothing = 260,
    }: ScrollProgressOptions = {},
) {
    useEffect(() => {
        const element = ref.current

        if (!element) {
            return
        }

        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
        let current = 0
        let target = 0
        let frame = 0
        let lastTime = 0
        let ready = false

        const render = () => {
            element.style.setProperty("--p", current.toFixed(4))
        }

        const measure = () => {
            const { top, height } = element.getBoundingClientRect()
            const viewport = window.innerHeight
            const raw = (enter * viewport - (top + height / 2)) / ((enter - exit) * viewport)

            return smoothstep(Math.min(1, Math.max(0, raw)))
        }

        const tick = (time: number) => {
            const elapsed = lastTime ? Math.min(Math.max(time - lastTime, 0), 64) : 16

            lastTime = time
            current += (target - current) * (1 - Math.exp(-elapsed / smoothing))

            if (Math.abs(target - current) < 0.0005) {
                current = target
                frame = 0
                lastTime = 0
            } else {
                frame = requestAnimationFrame(tick)
            }

            render()
        }

        const update = () => {
            target = reducedMotion.matches ? 1 : measure()

            if (!ready || reducedMotion.matches) {
                current = target
                ready = true
                render()

                return
            }

            if (!frame) {
                frame = requestAnimationFrame(tick)
            }
        }

        update()
        window.addEventListener("scroll", update, { passive: true })
        window.addEventListener("resize", update)
        reducedMotion.addEventListener("change", update)

        return () => {
            cancelAnimationFrame(frame)
            window.removeEventListener("scroll", update)
            window.removeEventListener("resize", update)
            reducedMotion.removeEventListener("change", update)
        }
    }, [ref, enter, exit, smoothing])
}
