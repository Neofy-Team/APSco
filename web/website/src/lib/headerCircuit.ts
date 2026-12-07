import {
    FADE_TIME,
    NODE_RADIUS,
    createNode,
    createSvgElement,
    getSkew,
    play,
    playNode,
    playWave,
    snap,
    type Point,
} from "@/lib/headerMotionShared"

const GRADIENT_ID = "header-circuit-fade"

const HEAD_SPEED = 560
const BRANCH_SPEED = 720
const ERASE_SPEED = 1000
const HOLD_TIME = 300
const IDLE_TIME = 2400
const WAVE_DELAY = 60

const RAIL_GAP = 4
const CHAMFER = 5
const PIN_INSET = 8
const COMET_LENGTH = 18
const OVERSHOOT = 24
const GAP_MARGIN = 14
const LOGO_MARGIN = 16

const BRANCH_SPECS = [
    { joinAt: 0.03, rise: 22, reach: 0.92, minGap: 70 },
    { joinAt: 0.32, rise: 12, reach: 0.8, minGap: 110 },
]

type Direction = 1 | -1

type Context = {
    width: number
    center: number
    direction: Direction
}

type Target = {
    element: HTMLElement
    near: number
    far: number
    entry: number
    bottom: number
}

type Branch = {
    path: string
    length: number
    distance: number
    end: Point
}

type Pin = {
    x: number
    bottom: number
    distance: number
}

type Plan = {
    width: number
    mirrored: boolean
    path: string
    length: number
    start: Point
    rail: number
    pins: Pin[]
    branches: Branch[]
    waves: HTMLElement[]
}

function toFlow(context: Context, x: number) {
    return context.direction === 1 ? x : context.width - x
}

function measure(context: Context, element: HTMLElement): Target {
    const skew = getSkew(element)
    const first = toFlow(context, element.offsetLeft)
    const second = toFlow(context, element.offsetLeft + element.offsetWidth)
    const near = Math.min(first, second)
    const far = Math.max(first, second)

    return {
        element,
        near: near - skew,
        far: far + skew,
        entry: near - context.direction * skew,
        bottom: element.offsetTop + element.offsetHeight - context.center,
    }
}

function createBranches(start: number, end: number, rail: number, distanceAt: (x: number) => number): Branch[] {
    const gap = end - start

    return BRANCH_SPECS.filter((spec) => gap >= spec.minGap).map((spec) => {
        const join = snap(start + gap * spec.joinAt)
        const reach = snap(start + gap * spec.reach)
        const top = rail - spec.rise

        return {
            path: `M ${join} ${rail} L ${join + spec.rise} ${top} H ${reach}`,
            length: spec.rise * Math.SQRT2 + reach - join - spec.rise,
            distance: distanceAt(join),
            end: { x: reach, y: top },
        }
    })
}

function createPlan(container: HTMLElement, header: Element): Plan | null {
    const origin = header.querySelector<HTMLElement>(".circuit-origin")
    const logo = origin?.parentElement
    const elements = Array.from(header.querySelectorAll<HTMLElement>(".circuit-target")).filter(
        (element) => element.offsetParent !== null,
    )

    if (!origin || !logo || elements.length === 0) return null

    const context: Context = {
        width: container.clientWidth,
        center: container.clientHeight / 2,
        direction: getComputedStyle(container).direction === "rtl" ? -1 : 1,
    }
    const targets = elements.map((element) => measure(context, element))
    const originBox = measure(context, origin)
    const logoBox = measure(context, logo)

    const wantedRail = Math.max(...targets.map((target) => target.bottom)) + RAIL_GAP
    const rail = Math.round(context.center + wantedRail - 0.5) + 0.5 - context.center
    const originCenter = origin.offsetTop + origin.offsetHeight / 2 - context.center
    const start: Point = {
        x: snap((originBox.near + originBox.far) / 2),
        y: Math.min(originCenter + parseFloat(getComputedStyle(origin).fontSize) * 0.5, rail - CHAMFER - 3),
    }
    const end = context.width + OVERSHOOT
    const drop = rail - CHAMFER - start.y
    const distanceAt = (x: number) => drop + CHAMFER * Math.SQRT2 + x - start.x - CHAMFER

    const pins = targets.map((target) => {
        const x = snap(target.entry + PIN_INSET)

        return { x, bottom: target.bottom, distance: distanceAt(x) }
    })

    const gaps = [
        [logoBox.far + LOGO_MARGIN, targets[0].near - GAP_MARGIN],
        ...targets.slice(1).map((target, index) => [targets[index].far + GAP_MARGIN, target.near - GAP_MARGIN]),
    ]

    return {
        width: context.width,
        mirrored: context.direction === -1,
        path: `M ${start.x} ${start.y} V ${rail - CHAMFER} l ${CHAMFER} ${CHAMFER} H ${end}`,
        length: distanceAt(end),
        start,
        rail,
        pins,
        branches: gaps.flatMap(([from, to]) => createBranches(from, to, rail, distanceAt)),
        waves: elements,
    }
}

function mount(svg: SVGSVGElement, plan: Plan) {
    const { width, path, length, start, rail, pins, branches, waves } = plan
    const dash = length + 2

    const arrival = (distance: number) => (distance / HEAD_SPEED) * 1000
    const headTime = arrival(dash)
    const eraseStart = headTime + HOLD_TIME
    const vanish = (distance: number) => eraseStart + (distance / ERASE_SPEED) * 1000
    const cycle = vanish(dash) + FADE_TIME + IDLE_TIME

    const animations: Animation[] = []

    const defs = createSvgElement("defs")
    const gradient = createSvgElement("linearGradient", {
        id: GRADIENT_ID,
        gradientUnits: "userSpaceOnUse",
        x1: start.x,
        x2: width,
    })

    ;[
        [0, 0.85],
        [0.7, 0.85],
        [1, 0],
    ].forEach(([offset, opacity]) => {
        const stop = createSvgElement("stop", { offset })

        stop.setAttribute("style", `stop-color: var(--accent-tints-30); stop-opacity: ${opacity}`)
        gradient.append(stop)
    })

    defs.append(gradient)

    const root = createSvgElement(
        "g",
        plan.mirrored ? { transform: `translate(${width} 0) scale(-1 1)` } : {},
    )

    const line = createSvgElement("path", {
        d: path,
        stroke: `url(#${GRADIENT_ID})`,
        "stroke-dasharray": dash,
        "stroke-dashoffset": dash,
        class: "circuit-line",
    })

    const comet = createSvgElement("path", {
        d: path,
        "stroke-dasharray": `${COMET_LENGTH} ${dash + COMET_LENGTH * 2}`,
        "stroke-dashoffset": COMET_LENGTH,
        class: "circuit-line circuit-comet",
    })

    root.append(line, comet)

    animations.push(
        play(line, cycle, [
            { time: 0, strokeDashoffset: dash },
            { time: headTime, strokeDashoffset: 0 },
            { time: eraseStart, strokeDashoffset: 0 },
            { time: vanish(dash), strokeDashoffset: -dash },
        ]),
        play(comet, cycle, [
            { time: 0, strokeDashoffset: COMET_LENGTH },
            { time: arrival(dash + COMET_LENGTH), strokeDashoffset: -dash },
        ]),
    )

    const originNode = createNode(start)

    root.append(originNode)
    animations.push(...playNode(originNode, cycle, 0, vanish(0)))

    pins.forEach((pin) => {
        const stem = createSvgElement("line", {
            x1: pin.x,
            y1: rail - NODE_RADIUS,
            x2: pin.x,
            y2: pin.bottom,
            class: "circuit-pin",
        })
        const node = createNode({ x: pin.x, y: rail }, [stem])

        root.append(node)
        animations.push(...playNode(node, cycle, arrival(pin.distance), vanish(pin.distance)))
    })

    branches.forEach((branch) => {
        const branchDash = branch.length + 2
        const growStart = arrival(branch.distance)
        const growEnd = growStart + (branch.length / BRANCH_SPEED) * 1000
        const vanishAt = vanish(branch.distance)

        const element = createSvgElement("path", {
            d: branch.path,
            "stroke-dasharray": branchDash,
            "stroke-dashoffset": branchDash,
            class: "circuit-line circuit-branch",
        })
        const node = createNode(branch.end)

        root.append(element, node)

        animations.push(
            play(element, cycle, [
                { time: 0, strokeDashoffset: branchDash, opacity: 1 },
                { time: growStart, strokeDashoffset: branchDash, opacity: 1 },
                { time: growEnd, strokeDashoffset: 0, opacity: 1 },
                { time: vanishAt, strokeDashoffset: 0, opacity: 1 },
                { time: vanishAt + FADE_TIME, strokeDashoffset: 0, opacity: 0 },
            ]),
            ...playNode(node, cycle, growEnd, vanishAt),
        )
    })

    waves.forEach((element, index) => {
        animations.push(playWave(element, cycle, arrival(pins[index].distance) + WAVE_DELAY))
    })

    svg.setAttribute("width", String(width))
    svg.setAttribute("height", "1")
    svg.replaceChildren(defs, root)

    return () => {
        animations.forEach((animation) => animation.cancel())
        svg.replaceChildren()
    }
}

export function mountCircuit(svg: SVGSVGElement, container: HTMLElement, header: Element) {
    const plan = createPlan(container, header)

    return plan ? mount(svg, plan) : () => {}
}
