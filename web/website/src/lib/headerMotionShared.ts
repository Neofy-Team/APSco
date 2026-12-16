const SVG_NS = "http://www.w3.org/2000/svg"
const NODE_APPEAR_TIME = 120

export const NODE_RADIUS = 2.25
export const POP_TIME = 280
export const FADE_TIME = 220
export const WAVE_TIME = 1800

export type Point = {
    x: number
    y: number
}

export function snap(value: number) {
    return Math.round(value - 0.5) + 0.5
}

export type Frame = {
    time: number
    easing?: string
    [property: string]: string | number | undefined
}

export function createSvgElement<K extends keyof SVGElementTagNameMap>(
    tag: K,
    attributes: Record<string, string | number> = {},
) {
    const element = document.createElementNS(SVG_NS, tag)

    Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, String(value)))

    return element
}

export function getSkew(element: HTMLElement) {
    return (Math.abs(new DOMMatrix(getComputedStyle(element).transform).c) * element.offsetHeight) / 2
}

export function play(element: Element, cycle: number, frames: Frame[], iterations = Infinity) {
    const first = frames[0]
    const last = frames[frames.length - 1]
    const padded = [
        ...(first.time > 0 ? [{ ...first, time: 0 }] : []),
        ...frames,
        ...(last.time < cycle ? [{ ...last, time: cycle }] : []),
    ]
    let previous = 0
    const keyframes = padded.map(({ time, ...properties }) => {
        previous = Math.max(previous, Math.min(time / cycle, 1))

        return { ...properties, offset: previous }
    })

    return element.animate(keyframes, { duration: cycle, iterations })
}

export function playWave(element: Element, cycle: number, begin: number) {
    return play(element, cycle, [
        { time: begin, scale: "1", easing: "ease-in-out" },
        { time: begin + WAVE_TIME / 2, scale: "1.05", easing: "ease-in-out" },
        { time: begin + WAVE_TIME, scale: "1" },
    ])
}

export function createNode(point: Point, extras: Element[] = []) {
    const node = createSvgElement("g", { class: "circuit-node" })
    const ring = createSvgElement("circle", {
        cx: point.x,
        cy: point.y,
        r: NODE_RADIUS,
        class: "circuit-ring",
    })

    node.append(...extras, ring)

    return node
}

export function playNode(
    node: Element,
    cycle: number,
    appearAt: number,
    vanishAt: number,
    { iterations = Infinity, peak = 1 } = {},
) {
    const animations = [
        play(
            node,
            cycle,
            [
                { time: 0, opacity: 0 },
                { time: appearAt, opacity: 0 },
                { time: appearAt + NODE_APPEAR_TIME, opacity: peak },
                { time: vanishAt, opacity: peak },
                { time: vanishAt + FADE_TIME, opacity: 0 },
            ],
            iterations,
        ),
    ]

    if (node.lastElementChild) {
        animations.push(
            play(
                node.lastElementChild,
                cycle,
                [
                    { time: 0, transform: "scale(1.9)" },
                    { time: appearAt, transform: "scale(1.9)", easing: "ease-out" },
                    { time: appearAt + POP_TIME, transform: "scale(1)" },
                ],
                iterations,
            ),
        )
    }

    return animations
}
