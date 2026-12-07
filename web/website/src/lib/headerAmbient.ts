import {
    FADE_TIME,
    createNode,
    createSvgElement,
    play,
    playNode,
} from "@/lib/headerMotionShared"

const FALLBACK_CELL = 14
const EDGE_MARGIN = 3
const OBSTACLE_PAD = 4
const NOTCH_ANGLE_RAD = (27 * Math.PI) / 180
const TAB_GAP_PX = 8
const DIAG_OFFSET = 100000
const PLACEMENT_ATTEMPTS = 18
const WALK_RETRIES = 6
const NODE_OPACITY = 0.78
const MID_NODE_CHANCE = 0.38
const BRIGHT_CHANCE = 0.35

const DESKTOP_PROFILE = {
    drawTime: [850, 1450],
    holdTime: [650, 1650],
    eraseTime: [800, 1350],
    restTime: [220, 950],
    burstJitter: 180,
    waveSpacing: 520,
    burstSize: [2, 4] as const,
    minWaves: 4,
    maxWaves: 6,
    cellsPerWave: 70,
    segments: [3, 6] as const,
    runSpan: [1, 3] as const,
}

const COMPACT_PROFILE = {
    drawTime: [700, 1200],
    holdTime: [550, 1300],
    eraseTime: [650, 1100],
    restTime: [180, 720],
    burstJitter: 140,
    waveSpacing: 440,
    burstSize: [2, 3] as const,
    minWaves: 3,
    maxWaves: 4,
    cellsPerWave: 32,
    segments: [3, 5] as const,
    runSpan: [1, 2] as const,
}

const SMOOTH_IN = "cubic-bezier(.4, 0, .2, 1)"
const SMOOTH_OUT = "cubic-bezier(.4, 0, .55, 1)"

type Box = {
    left: number
    top: number
    right: number
    bottom: number
}

type GridCell = {
    col: number
    row: number
}

type GridMap = {
    width: number
    height: number
    cell: number
    cols: number
    rows: number
    lowerRow: number
    freeCount: number
    free: boolean[][]
    zones: GridCell[][]
}

type Archetype = "chamfer" | "orthogonal" | "hybrid"

type StepCandidate = {
    dc: number
    dr: number
    steps: number
}

type Junction = {
    x: number
    y: number
    progress: number
}

type Shape = {
    path: string
    length: number
    start: { x: number; y: number }
    end: { x: number; y: number }
    mid?: Junction
    keys: number[]
    bright: boolean
}

function between([min, max]: readonly [number, number] | number[]) {
    return min + Math.random() * (max - min)
}

function intBetween(min: number, max: number) {
    return min + Math.floor(Math.random() * (max - min + 1))
}

function pick<T>(list: T[]) {
    return list[Math.floor(Math.random() * list.length)]
}

function shuffle<T>(items: T[]) {
    const copy = [...items]

    for (let index = copy.length - 1; index > 0; index--) {
        const swap = Math.floor(Math.random() * (index + 1))
        const temp = copy[index]
        copy[index] = copy[swap]
        copy[swap] = temp
    }

    return copy
}

function vertexKey(col: number, row: number, cols: number) {
    return row * cols + col
}

function diagKey(c1: number, r1: number, c2: number, r2: number, cols: number) {
    return DIAG_OFFSET + Math.min(r1, r2) * cols + Math.min(c1, c2)
}

function buildGridMap(container: HTMLElement, header: Element, cell: number): GridMap | null {
    const containerRect = container.getBoundingClientRect()
    const width = Math.round(containerRect.width)
    const height = Math.round(containerRect.height)

    if (width < 48 || height < 28) return null

    const cols = Math.floor((width - EDGE_MARGIN) / cell) + 1
    const rows = Math.floor((height - EDGE_MARGIN) / cell) + 1

    if (cols < 4 || rows < 3) return null

    const barScope = container.parentElement ?? header
    const obstacles: Box[] = Array.from(
        barScope.querySelectorAll<HTMLElement>(".circuit-obstacle, .circuit-target, .header-tab"),
    )
        .filter((element) => element.offsetParent !== null)
        .map((element) => {
            const rect = element.getBoundingClientRect()

            return {
                left: rect.left - containerRect.left - OBSTACLE_PAD,
                top: rect.top - containerRect.top - OBSTACLE_PAD,
                right: rect.right - containerRect.left + OBSTACLE_PAD,
                bottom: rect.bottom - containerRect.top + OBSTACLE_PAD,
            }
        })

    const tabsEl = barScope.querySelector<HTMLElement>(".header-tabs")
    const hasNotch = tabsEl !== null && tabsEl.offsetParent !== null
    const isRtl = getComputedStyle(container).direction === "rtl"
    let barY = height
    let notchHeight = 0
    let slant = 0
    let notchBase = 0

    if (hasNotch && tabsEl) {
        const tabsRect = tabsEl.getBoundingClientRect()
        barY = tabsRect.top - containerRect.top - 2
        notchHeight = Math.max(1, height - barY)
        slant = notchHeight * Math.tan(NOTCH_ANGLE_RAD)

        if (isRtl) {
            const tabsLeft = tabsRect.left - containerRect.left
            notchBase = tabsLeft - TAB_GAP_PX + slant
        } else {
            const tabsRight = tabsRect.right - containerRect.left
            notchBase = tabsRight + TAB_GAP_PX - slant
        }
    }

    const isInsideGlass = (x: number, y: number) => {
        if (x < EDGE_MARGIN || x > width - EDGE_MARGIN || y < EDGE_MARGIN || y > height - EDGE_MARGIN) {
            return false
        }

        if (hasNotch && y > barY - 4) {
            const ratio = Math.max(0, Math.min(1, (y - barY) / notchHeight))

            if (isRtl) {
                const maxAllowed = notchBase - ratio * slant - EDGE_MARGIN
                if (x > maxAllowed) return false
            } else {
                const minAllowed = notchBase + ratio * slant + EDGE_MARGIN
                if (x < minAllowed) return false
            }
        }

        return !obstacles.some((box) => x >= box.left && x <= box.right && y >= box.top && y <= box.bottom)
    }

    const free: boolean[][] = Array.from({ length: rows }, () => Array<boolean>(cols).fill(false))
    const lowerRow = hasNotch ? Math.max(1, Math.floor(barY / cell)) : rows
    const zoneBuckets: GridCell[][] = hasNotch ? [[], [], [], []] : [[], [], []]
    let freeCount = 0

    for (let row = 0; row < rows; row++) {
        const y = row * cell + 0.5

        for (let col = 0; col < cols; col++) {
            const x = col * cell + 0.5

            if (!isInsideGlass(x, y)) continue

            free[row][col] = true
            freeCount++

            if (hasNotch && row >= lowerRow) {
                zoneBuckets[3].push({ col, row })
            } else if (x < width * 0.34) {
                zoneBuckets[0].push({ col, row })
            } else if (x < width * 0.68) {
                zoneBuckets[1].push({ col, row })
            } else {
                zoneBuckets[2].push({ col, row })
            }
        }
    }

    const zones = zoneBuckets.filter((bucket) => bucket.length > 0)

    if (freeCount < 6 || zones.length === 0) return null

    return {
        width,
        height,
        cell,
        cols,
        rows,
        lowerRow,
        freeCount,
        free,
        zones,
    }
}

function tryStep(
    map: GridMap,
    from: GridCell,
    dc: number,
    dr: number,
    steps: number,
    used: Set<number>,
    claimed: Set<number>,
) {
    const keys: number[] = []
    let col = from.col
    let row = from.row

    for (let step = 0; step < steps; step++) {
        const nextCol = col + dc
        const nextRow = row + dr

        if (nextCol < 0 || nextCol >= map.cols || nextRow < 0 || nextRow >= map.rows) return null
        if (!map.free[nextRow][nextCol]) return null

        if (dc !== 0 && dr !== 0) {
            if (!map.free[row][nextCol] && !map.free[nextRow][col]) return null

            const dKey = diagKey(col, row, nextCol, nextRow, map.cols)
            if (used.has(dKey) || claimed.has(dKey)) return null
            keys.push(dKey)
        }

        const vKey = vertexKey(nextCol, nextRow, map.cols)
        if (used.has(vKey) || claimed.has(vKey)) return null
        keys.push(vKey)

        col = nextCol
        row = nextRow
    }

    return { target: { col, row }, keys }
}

function buildCandidateSteps(
    archetype: Archetype,
    dirX: 1 | -1,
    prevDc: number,
    prevDr: number,
    lastVy: 1 | -1 | 0,
    preferDown: boolean,
    runSpan: readonly [number, number],
): StepCandidate[] {
    const baseOrder: (1 | -1)[] = preferDown
        ? [1, -1]
        : Math.random() < 0.5
          ? [1, -1]
          : [-1, 1]
    const flippedVy = lastVy !== 0 ? (-lastVy as 1 | -1) : baseOrder[0]
    const verticalOrder: (1 | -1)[] =
        lastVy === 0
            ? baseOrder
            : preferDown && Math.random() < 0.5
              ? [1, -1]
              : Math.random() < 0.65
                ? [flippedVy, -flippedVy as 1 | -1]
                : [-flippedVy as 1 | -1, flippedVy]
    const wasHorizontal = prevDr === 0 && prevDc !== 0
    const candidates: { dc: number; dr: number; steps: number }[] = []

    if (wasHorizontal) {
        if (archetype === "chamfer") {
            verticalOrder.forEach((vy) => {
                candidates.push({ dc: dirX, dr: vy, steps: Math.random() < 0.35 ? 2 : 1 })
                candidates.push({ dc: dirX, dr: vy, steps: 1 })
            })
            verticalOrder.forEach((vy) => candidates.push({ dc: 0, dr: vy, steps: 1 }))
        } else if (archetype === "orthogonal") {
            verticalOrder.forEach((vy) => {
                candidates.push({ dc: 0, dr: vy, steps: Math.random() < 0.3 ? 2 : 1 })
                candidates.push({ dc: 0, dr: vy, steps: 1 })
            })
            verticalOrder.forEach((vy) => candidates.push({ dc: dirX, dr: vy, steps: 1 }))
        } else {
            verticalOrder.forEach((vy) => {
                if (Math.random() < 0.55) {
                    candidates.push({ dc: dirX, dr: vy, steps: intBetween(1, 2) })
                    candidates.push({ dc: 0, dr: vy, steps: 1 })
                } else {
                    candidates.push({ dc: 0, dr: vy, steps: intBetween(1, 2) })
                    candidates.push({ dc: dirX, dr: vy, steps: 1 })
                }
            })
        }
    } else {
        const primaryLen = intBetween(runSpan[0], runSpan[1])
        candidates.push({ dc: dirX, dr: 0, steps: primaryLen })
        if (primaryLen > 1) candidates.push({ dc: dirX, dr: 0, steps: 1 })

        if (archetype !== "orthogonal") {
            candidates.push({ dc: dirX, dr: flippedVy, steps: 1 })
        }
    }

    return candidates
}

function createZigzagShape(
    map: GridMap,
    zone: GridCell[],
    claimed: Set<number>,
    segmentRange: readonly [number, number],
    runSpan: readonly [number, number],
): Shape | null {
    const archetypes: Archetype[] = ["chamfer", "orthogonal", "hybrid"]

    for (let attempt = 0; attempt < PLACEMENT_ATTEMPTS; attempt++) {
        const origin = pick(zone)
        const startVKey = vertexKey(origin.col, origin.row, map.cols)

        if (claimed.has(startVKey)) continue

        const archetype = pick(archetypes)
        const edgeRatio = origin.col / Math.max(1, map.cols - 1)
        const dirX: 1 | -1 =
            edgeRatio < 0.2 ? 1 : edgeRatio > 0.8 ? -1 : Math.random() < 0.5 ? 1 : -1
        const targetSegments = intBetween(segmentRange[0], segmentRange[1])
        const minTurns = attempt < PLACEMENT_ATTEMPTS - 3 ? 2 : 1
        const preferDown = map.lowerRow < map.rows && origin.row < map.lowerRow && Math.random() < 0.65

        const vertices: GridCell[] = [origin]
        const used = new Set<number>([startVKey])
        let prevDc = 0
        let prevDr = 0
        let lastVy: 1 | -1 | 0 = 0
        let turns = 0

        for (let seg = 0; seg < targetSegments; seg++) {
            const startHorizontal = seg === 0 ? Math.random() < 0.65 : false
            const candidates: StepCandidate[] =
                seg === 0 && startHorizontal
                    ? [
                          { dc: dirX, dr: 0, steps: intBetween(1, runSpan[1]) },
                          { dc: dirX, dr: 0, steps: 1 },
                      ]
                    : buildCandidateSteps(archetype, dirX, prevDc, prevDr, lastVy, preferDown, runSpan)

            let advanced = false

            for (let retry = 0; retry < Math.min(WALK_RETRIES, candidates.length); retry++) {
                const candidate = candidates[retry]
                if (seg > 0 && candidate.dc === -prevDc && candidate.dr === -prevDr) continue

                const result = tryStep(
                    map,
                    vertices[vertices.length - 1],
                    candidate.dc,
                    candidate.dr,
                    candidate.steps,
                    used,
                    claimed,
                )

                if (!result) continue

                if (seg > 0 && (candidate.dc !== prevDc || candidate.dr !== prevDr)) {
                    turns++
                }

                result.keys.forEach((key) => used.add(key))
                vertices.push(result.target)
                prevDc = candidate.dc
                prevDr = candidate.dr
                if (candidate.dr !== 0) lastVy = candidate.dr > 0 ? 1 : -1
                advanced = true
                break
            }

            if (!advanced) break
        }

        if (turns < minTurns || vertices.length < 3) continue

        const points = vertices.map(({ col, row }) => ({
            x: col * map.cell + 0.5,
            y: row * map.cell + 0.5,
        }))

        if (Math.random() < 0.45) points.reverse()

        const cumulative: number[] = [0]
        for (let index = 1; index < points.length; index++) {
            const dist = Math.hypot(points[index].x - points[index - 1].x, points[index].y - points[index - 1].y)
            cumulative.push(cumulative[index - 1] + dist)
        }

        const totalLength = cumulative[cumulative.length - 1]
        if (totalLength < map.cell * 2.2) continue

        let mid: Junction | undefined
        if (points.length >= 4 && Math.random() < MID_NODE_CHANCE) {
            const midIndex = intBetween(1, points.length - 2)
            mid = {
                x: points[midIndex].x,
                y: points[midIndex].y,
                progress: cumulative[midIndex] / totalLength,
            }
        }

        return {
            path: points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" "),
            length: totalLength,
            start: points[0],
            end: points[points.length - 1],
            mid,
            keys: [...used],
            bright: Math.random() < BRIGHT_CHANCE,
        }
    }

    return null
}

export function mountAmbient(svg: SVGSVGElement, container: HTMLElement, header: Element, compact: boolean) {
    const profile = compact ? COMPACT_PROFILE : DESKTOP_PROFILE
    const cell = parseFloat(getComputedStyle(container).getPropertyValue("--cell")) || FALLBACK_CELL
    const map = buildGridMap(container, header, cell)

    if (!map) return () => {}

    const waveCount = Math.min(
        profile.maxWaves,
        Math.max(profile.minWaves, Math.round(map.freeCount / profile.cellsPerWave)),
    )

    const claimed = new Set<number>()
    const timers = new Set<number>()
    const running = new Set<Animation>()
    let stopped = false

    const later = (callback: () => void, delay: number) => {
        const id = window.setTimeout(() => {
            timers.delete(id)
            if (!stopped) callback()
        }, delay)

        timers.add(id)
    }

    const launchSingleTrace = (group: SVGGElement, shape: Shape, onDone: () => void) => {
        const traceLayer = createSvgElement("g")
        const draw = between(profile.drawTime)
        const hold = between(profile.holdTime)
        const erase = between(profile.eraseTime)
        const eraseStart = draw + hold
        const eraseEnd = eraseStart + erase
        const total = eraseEnd + FADE_TIME
        const dash = shape.length + 2

        const line = createSvgElement("path", {
            d: shape.path,
            "stroke-dasharray": dash,
            "stroke-dashoffset": dash,
            class: shape.bright ? "circuit-line circuit-ambient-bright" : "circuit-line circuit-ambient",
        })
        const startNode = createNode(shape.start)
        const endNode = createNode(shape.end)

        traceLayer.append(line, startNode, endNode)

        const animations = [
            play(
                line,
                total,
                [
                    { time: 0, strokeDashoffset: dash, easing: SMOOTH_IN },
                    { time: draw, strokeDashoffset: 0 },
                    { time: eraseStart, strokeDashoffset: 0, easing: SMOOTH_OUT },
                    { time: eraseEnd, strokeDashoffset: -dash },
                ],
                1,
            ),
            ...playNode(startNode, total, 0, eraseStart, { iterations: 1, peak: NODE_OPACITY }),
            ...playNode(endNode, total, draw, Math.max(draw + 80, eraseEnd - FADE_TIME), {
                iterations: 1,
                peak: NODE_OPACITY,
            }),
        ]

        if (shape.mid) {
            const midNode = createNode({ x: shape.mid.x, y: shape.mid.y })
            const appearAt = draw * shape.mid.progress
            const vanishAt = eraseStart + erase * shape.mid.progress

            traceLayer.append(midNode)
            animations.push(
                ...playNode(midNode, total, appearAt, Math.max(appearAt + 90, vanishAt), {
                    iterations: 1,
                    peak: NODE_OPACITY * 0.85,
                }),
            )
        }

        group.append(traceLayer)
        animations.forEach((animation) => running.add(animation))

        animations[0].finished
            .then(() => {
                animations.forEach((animation) => running.delete(animation))
                traceLayer.remove()
                shape.keys.forEach((key) => claimed.delete(key))
                if (!stopped) onDone()
            })
            .catch(() => {
                shape.keys.forEach((key) => claimed.delete(key))
            })
    }

    const runWave = (waveGroup: SVGGElement) => {
        if (stopped) return

        waveGroup.replaceChildren()

        const desiredCount = intBetween(profile.burstSize[0], profile.burstSize[1])
        const orderedZones = shuffle(map.zones)
        const shapes: Shape[] = []

        for (let index = 0; index < desiredCount; index++) {
            const zone = orderedZones[index % orderedZones.length]
            const shape = createZigzagShape(map, zone, claimed, profile.segments, profile.runSpan)

            if (!shape) continue

            shape.keys.forEach((key) => claimed.add(key))
            shapes.push(shape)
        }

        if (shapes.length === 0) {
            later(() => runWave(waveGroup), between(profile.restTime))
            return
        }

        let remaining = shapes.length

        shapes.forEach((shape, index) => {
            const jitter = index === 0 ? 0 : Math.random() * profile.burstJitter

            later(() => {
                launchSingleTrace(waveGroup, shape, () => {
                    remaining--
                    if (remaining <= 0 && !stopped) {
                        later(() => runWave(waveGroup), between(profile.restTime))
                    }
                })
            }, jitter)
        })
    }

    svg.setAttribute("width", String(map.width))
    svg.setAttribute("height", String(map.height))
    svg.replaceChildren()

    Array.from({ length: waveCount }, (_, waveIndex) => {
        const waveGroup = createSvgElement("g")

        svg.append(waveGroup)
        later(() => runWave(waveGroup), 120 + waveIndex * profile.waveSpacing + Math.random() * 160)
    })

    return () => {
        stopped = true
        timers.forEach((id) => window.clearTimeout(id))
        timers.clear()
        running.forEach((animation) => animation.cancel())
        running.clear()
        claimed.clear()
        svg.replaceChildren()
    }
}
