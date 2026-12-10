import {
    FADE_TIME,
    createNode,
    createSvgElement,
    play,
    playNode,
} from "@/lib/headerMotionShared"

const FALLBACK_CELL = 14
const EDGE_MARGIN = 3
const OBSTACLE_PAD = 5
const DIAG_OFFSET = 100000
const PLACEMENT_ATTEMPTS = 26
const NODE_OPACITY = 0.82
const BRIGHT_CHANCE = 0.42
const BRANCH_CHANCE = 0.24

const DESKTOP_PROFILE = {
    baseSpeed: 135,
    minDraw: 780,
    maxDraw: 1750,
    holdTime: [950, 2200] as const,
    minErase: 720,
    maxErase: 1550,
    restTime: [200, 820] as const,
    burstJitter: 200,
    waveSpacing: 480,
    burstSize: [2, 4] as const,
    minWaves: 4,
    maxWaves: 6,
    cellsPerWave: 68,
}

const COMPACT_PROFILE = {
    baseSpeed: 120,
    minDraw: 680,
    maxDraw: 1350,
    holdTime: [750, 1650] as const,
    minErase: 620,
    maxErase: 1200,
    restTime: [180, 680] as const,
    burstJitter: 150,
    waveSpacing: 420,
    burstSize: [2, 3] as const,
    minWaves: 3,
    maxWaves: 4,
    cellsPerWave: 32,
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

type SegmentStep = {
    dc: number
    dr: number
    steps: number
}

type TraceBranch = {
    path: string
    length: number
    end: { x: number; y: number }
    progress: number
}

type Shape = {
    path: string
    length: number
    start: { x: number; y: number }
    end: { x: number; y: number }
    branch?: TraceBranch
    keys: number[]
    bright: boolean
}

type LengthTier = "long" | "medium" | "short"

function between([min, max]: readonly [number, number]) {
    return min + Math.random() * (max - min)
}

function intBetween(min: number, max: number) {
    return min + Math.floor(Math.random() * (max - min + 1))
}

function clamp(value: number, min: number, max: number) {
    return Math.max(min, Math.min(max, value))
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

    if (cols < 5 || rows < 3) return null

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
    let barY = height

    if (hasNotch && tabsEl) {
        const tabsRect = tabsEl.getBoundingClientRect()
        barY = tabsRect.top - containerRect.top - 2
    }

    const isInsideGlass = (x: number, y: number) => {
        if (x < EDGE_MARGIN || x > width - EDGE_MARGIN || y < EDGE_MARGIN || y > height - EDGE_MARGIN) {
            return false
        }

        if (hasNotch && y >= barY - 2) {
            return false
        }

        return !obstacles.some((box) => x >= box.left && x <= box.right && y >= box.top && y <= box.bottom)
    }

    const free: boolean[][] = Array.from({ length: rows }, () => Array<boolean>(cols).fill(false))
    const lowerRow = hasNotch ? Math.max(1, Math.floor(barY / cell)) : rows
    const zoneBuckets: GridCell[][] = [[], [], []]
    let freeCount = 0

    for (let row = 0; row < rows; row++) {
        const y = row * cell + 0.5

        for (let col = 0; col < cols; col++) {
            const x = col * cell + 0.5

            if (!isInsideGlass(x, y)) continue

            free[row][col] = true
            freeCount++

            if (x < width * 0.35) {
                zoneBuckets[0].push({ col, row })
            } else if (x < width * 0.7) {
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

function pickTier(compact: boolean): LengthTier {
    const roll = Math.random()

    if (compact) {
        if (roll < 0.25) return "long"
        if (roll < 0.7) return "medium"
        return "short"
    }

    if (roll < 0.42) return "long"
    if (roll < 0.78) return "medium"
    return "short"
}

function buildPcbRecipes(tier: LengthTier, dirX: 1 | -1, vy: 1 | -1, compact: boolean): SegmentStep[][] {
    const invVy = (-vy) as 1 | -1

    if (tier === "long") {
        const bridgeRun = compact ? intBetween(3, 5) : intBetween(5, 9)
        const leadRun = compact ? intBetween(1, 3) : intBetween(2, 4)
        const tailRun = compact ? intBetween(1, 3) : intBetween(2, 4)
        const rampA = Math.random() < 0.55 ? 2 : 1
        const rampB = Math.random() < 0.45 ? 2 : 1

        return shuffle([
            [
                { dc: dirX, dr: vy, steps: rampA },
                { dc: dirX, dr: 0, steps: bridgeRun },
                { dc: dirX, dr: invVy, steps: 1 },
                { dc: dirX, dr: 0, steps: intBetween(1, 3) },
                { dc: dirX, dr: invVy, steps: 1 },
                { dc: dirX, dr: 0, steps: tailRun },
            ],
            [
                { dc: dirX, dr: 0, steps: leadRun },
                { dc: dirX, dr: vy, steps: rampA },
                { dc: dirX, dr: 0, steps: bridgeRun },
                { dc: dirX, dr: invVy, steps: rampB },
                { dc: dirX, dr: 0, steps: tailRun },
            ],
            [
                { dc: dirX, dr: 0, steps: intBetween(4, compact ? 6 : 9) },
                { dc: dirX, dr: vy, steps: rampA },
                { dc: dirX, dr: 0, steps: intBetween(3, compact ? 5 : 8) },
            ],
            [
                { dc: dirX, dr: 0, steps: leadRun },
                { dc: dirX, dr: vy, steps: 1 },
                { dc: dirX, dr: 0, steps: bridgeRun },
                { dc: dirX, dr: vy, steps: 1 },
                { dc: dirX, dr: 0, steps: tailRun },
            ],
        ])
    }

    if (tier === "medium") {
        const midRun = compact ? intBetween(2, 4) : intBetween(3, 6)
        const wingA = intBetween(1, 3)
        const wingB = intBetween(2, 4)
        const diagLen = Math.random() < 0.4 ? 2 : 1

        return shuffle([
            [
                { dc: dirX, dr: 0, steps: wingA },
                { dc: dirX, dr: vy, steps: diagLen },
                { dc: dirX, dr: 0, steps: midRun },
                { dc: dirX, dr: invVy, steps: diagLen },
                { dc: dirX, dr: 0, steps: wingB },
            ],
            [
                { dc: dirX, dr: 0, steps: intBetween(2, 5) },
                { dc: dirX, dr: vy, steps: diagLen },
                { dc: dirX, dr: 0, steps: midRun },
            ],
            [
                { dc: dirX, dr: vy, steps: diagLen },
                { dc: dirX, dr: 0, steps: midRun },
                { dc: dirX, dr: invVy, steps: 1 },
                { dc: dirX, dr: 0, steps: wingB },
            ],
            [
                { dc: 0, dr: vy, steps: intBetween(2, 3) },
                { dc: dirX, dr: 0, steps: intBetween(3, 6) },
            ],
        ])
    }

    return shuffle([
        [
            { dc: 0, dr: vy, steps: intBetween(2, 3) },
            { dc: dirX, dr: 0, steps: intBetween(2, 4) },
        ],
        [
            { dc: dirX, dr: 0, steps: intBetween(2, 4) },
            { dc: 0, dr: vy, steps: intBetween(2, 3) },
        ],
        [
            { dc: dirX, dr: 0, steps: intBetween(2, 3) },
            { dc: dirX, dr: vy, steps: 1 },
            { dc: dirX, dr: 0, steps: intBetween(2, 3) },
        ],
    ])
}

function tryAttachBranch(
    map: GridMap,
    vertices: GridCell[],
    points: { x: number; y: number }[],
    cumulative: number[],
    totalLength: number,
    dirX: 1 | -1,
    used: Set<number>,
    claimed: Set<number>,
): TraceBranch | undefined {
    if (vertices.length < 3 || Math.random() > BRANCH_CHANCE) return undefined

    const candidateIndices: number[] = []
    for (let index = 1; index < vertices.length - 1; index++) {
        const prev = vertices[index - 1]
        const curr = vertices[index]
        const next = vertices[index + 1]
        const horizontalBefore = curr.row === prev.row && Math.abs(curr.col - prev.col) >= 2
        const horizontalAfter = next.row === curr.row && Math.abs(next.col - curr.col) >= 2

        if (horizontalBefore || horizontalAfter) {
            candidateIndices.push(index)
        }
    }

    if (candidateIndices.length === 0) return undefined

    const anchorIndex = pick(candidateIndices)
    const anchor = vertices[anchorIndex]
    const branchDirs: (1 | -1)[] = Math.random() < 0.5 ? [-1, 1] : [1, -1]

    for (const branchVy of branchDirs) {
        const diag = tryStep(map, anchor, dirX, branchVy, 1, used, claimed)
        if (!diag) continue

        const tempUsed = new Set<number>(used)
        diag.keys.forEach((key) => tempUsed.add(key))

        const runSteps = intBetween(2, 4)
        const flat = tryStep(map, diag.target, dirX, 0, runSteps, tempUsed, claimed)
        if (!flat) continue

        diag.keys.forEach((key) => used.add(key))
        flat.keys.forEach((key) => used.add(key))

        const p0 = points[anchorIndex]
        const p1 = { x: diag.target.col * map.cell + 0.5, y: diag.target.row * map.cell + 0.5 }
        const p2 = { x: flat.target.col * map.cell + 0.5, y: flat.target.row * map.cell + 0.5 }
        const branchLength = Math.hypot(p1.x - p0.x, p1.y - p0.y) + Math.hypot(p2.x - p1.x, p2.y - p1.y)

        return {
            path: `M ${p0.x} ${p0.y} L ${p1.x} ${p1.y} L ${p2.x} ${p2.y}`,
            length: branchLength,
            end: p2,
            progress: cumulative[anchorIndex] / totalLength,
        }
    }

    return undefined
}

function createPcbShape(
    map: GridMap,
    zone: GridCell[],
    claimed: Set<number>,
    compact: boolean,
): Shape | null {
    const preferredTier = pickTier(compact)
    const tierFallbacks: LengthTier[] =
        preferredTier === "long"
            ? ["long", "medium", "short"]
            : preferredTier === "medium"
              ? ["medium", "short"]
              : ["short", "medium"]

    for (const tier of tierFallbacks) {
        const attemptsForTier = tier === preferredTier ? PLACEMENT_ATTEMPTS : 10

        for (let attempt = 0; attempt < attemptsForTier; attempt++) {
            const origin = pick(zone)
            const startVKey = vertexKey(origin.col, origin.row, map.cols)

            if (claimed.has(startVKey)) continue

            const edgeRatio = origin.col / Math.max(1, map.cols - 1)
            const dirX: 1 | -1 =
                edgeRatio < 0.28 ? 1 : edgeRatio > 0.72 ? -1 : Math.random() < 0.58 ? 1 : -1
            const rowRatio = origin.row / Math.max(1, map.rows - 1)
            const primaryVy: 1 | -1 =
                rowRatio < 0.35 ? 1 : rowRatio > 0.65 ? -1 : Math.random() < 0.5 ? 1 : -1

            const recipes = buildPcbRecipes(tier, dirX, primaryVy, compact)

            for (const recipe of recipes) {
                const vertices: GridCell[] = [origin]
                const used = new Set<number>([startVKey])
                let valid = true

                for (const segment of recipe) {
                    const stepResult = tryStep(
                        map,
                        vertices[vertices.length - 1],
                        segment.dc,
                        segment.dr,
                        segment.steps,
                        used,
                        claimed,
                    )

                    if (!stepResult) {
                        valid = false
                        break
                    }

                    stepResult.keys.forEach((key) => used.add(key))
                    vertices.push(stepResult.target)
                }

                if (!valid || vertices.length < 3) continue

                const orderedVertices = Math.random() < 0.42 ? [...vertices].reverse() : vertices
                const orderedDirX = orderedVertices === vertices ? dirX : (-dirX as 1 | -1)
                const points = orderedVertices.map(({ col, row }) => ({
                    x: col * map.cell + 0.5,
                    y: row * map.cell + 0.5,
                }))

                const cumulative: number[] = [0]
                for (let index = 1; index < points.length; index++) {
                    const dist = Math.hypot(
                        points[index].x - points[index - 1].x,
                        points[index].y - points[index - 1].y,
                    )
                    cumulative.push(cumulative[index - 1] + dist)
                }

                const totalLength = cumulative[cumulative.length - 1]
                const minCells = tier === "long" ? 9 : tier === "medium" ? 5.2 : 3.2

                if (totalLength < map.cell * minCells) continue

                const branch =
                    tier !== "short"
                        ? tryAttachBranch(
                              map,
                              orderedVertices,
                              points,
                              cumulative,
                              totalLength,
                              orderedDirX,
                              used,
                              claimed,
                          )
                        : undefined

                return {
                    path: points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" "),
                    length: totalLength,
                    start: points[0],
                    end: points[points.length - 1],
                    branch,
                    keys: [...used],
                    bright: tier === "long" ? Math.random() < 0.58 : Math.random() < BRIGHT_CHANCE,
                }
            }
        }
    }

    return null
}

export function mountAmbient(svg: SVGSVGElement, container: HTMLElement, header: Element, compact: boolean) {
    const profile = compact ? COMPACT_PROFILE : DESKTOP_PROFILE
    const cell = parseFloat(getComputedStyle(container).getPropertyValue("--cell")) || FALLBACK_CELL
    let map = buildGridMap(container, header, cell)

    if (!map) return () => {}

    const waveCount = Math.min(
        profile.maxWaves,
        Math.max(profile.minWaves, Math.round(map.freeCount / profile.cellsPerWave)),
    )

    const claimed = new Set<number>()
    const timers = new Set<number>()
    const running = new Set<Animation>()
    let maxHeight = map.height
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
        const scaledDraw = (shape.length / profile.baseSpeed) * 1000 * (0.85 + Math.random() * 0.3)
        const draw = clamp(scaledDraw, profile.minDraw, profile.maxDraw)
        const hold = between(profile.holdTime)
        const erase = clamp(draw * 0.88, profile.minErase, profile.maxErase)
        const eraseStart = draw + hold
        const eraseEnd = eraseStart + erase
        const total = eraseEnd + FADE_TIME
        const dash = shape.length + 2
        const lineClass = shape.bright ? "circuit-line circuit-ambient-bright" : "circuit-line circuit-ambient"

        const line = createSvgElement("path", {
            d: shape.path,
            "stroke-dasharray": dash,
            "stroke-dashoffset": dash,
            class: lineClass,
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
            ...playNode(endNode, total, draw, Math.max(draw + 90, eraseEnd - FADE_TIME), {
                iterations: 1,
                peak: NODE_OPACITY,
            }),
        ]

        if (shape.branch) {
            const branchDash = shape.branch.length + 2
            const branchStart = draw * shape.branch.progress
            const branchDuration = Math.max(240, (shape.branch.length / Math.max(1, shape.length)) * draw)
            const branchEnd = Math.min(eraseStart - 60, branchStart + branchDuration)
            const branchEraseStart = eraseStart + erase * shape.branch.progress
            const branchEraseEnd = Math.min(eraseEnd, branchEraseStart + branchDuration * 0.9)

            const branchPath = createSvgElement("path", {
                d: shape.branch.path,
                "stroke-dasharray": branchDash,
                "stroke-dashoffset": branchDash,
                class: lineClass,
            })
            const branchNode = createNode(shape.branch.end)

            traceLayer.append(branchPath, branchNode)
            animations.push(
                play(
                    branchPath,
                    total,
                    [
                        { time: 0, strokeDashoffset: branchDash },
                        { time: branchStart, strokeDashoffset: branchDash, easing: SMOOTH_IN },
                        { time: branchEnd, strokeDashoffset: 0 },
                        { time: branchEraseStart, strokeDashoffset: 0, easing: SMOOTH_OUT },
                        { time: Math.max(branchEraseStart + 120, branchEraseEnd), strokeDashoffset: -branchDash },
                    ],
                    1,
                ),
                ...playNode(branchNode, total, branchEnd, Math.max(branchEnd + 90, branchEraseEnd - FADE_TIME), {
                    iterations: 1,
                    peak: NODE_OPACITY * 0.92,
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

        const freshMap = buildGridMap(container, header, cell)
        if (freshMap && freshMap.cols === map!.cols) {
            map = freshMap
            if (freshMap.height > maxHeight) {
                maxHeight = freshMap.height
                svg.setAttribute("height", String(maxHeight))
            }
        }

        const activeMap = map!
        waveGroup.replaceChildren()

        const desiredCount = intBetween(profile.burstSize[0], profile.burstSize[1])
        const orderedZones = shuffle(activeMap.zones)
        const shapes: Shape[] = []

        for (let index = 0; index < desiredCount; index++) {
            const zone = orderedZones[index % orderedZones.length]
            const shape = createPcbShape(activeMap, zone, claimed, compact)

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
    svg.setAttribute("height", String(maxHeight))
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
