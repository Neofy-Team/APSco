"use client"

import { useEffect, useRef } from "react"

const EARTH_BITMAP = [
    "000000000000000000",
    "00000ff00000000000",
    "0007f7f80007ffff00",
    "0ffffff017fffffff8",
    "1ffffff83ffffffffe",
    "07ffff987f7ffffffe",
    "03ffff00ffbffffffc",
    "01fffe017ffffbfff8",
    "00fffe00ff3ff3fff0",
    "007ffc00f71fffffe0",
    "003ff800c20fffffd0",
    "001ff00007f7ffffb0",
    "000fc0000ff7ffff40",
    "000720001ff7fffe00",
    "000318001fe3effc00",
    "000180007ff1e7f000",
    "0000e0007ff0c3d000",
    "00007e007ff0419000",
    "00003fc07fe0018000",
    "00003ff03fc000b000",
    "00003ff80fc0005e00",
    "00001ffc0fc0003300",
    "00001ffc0fc0000000",
    "00000ff807c0001f80",
    "00000ff007c8003fc0",
    "000007e00788003fe0",
    "000003e00380003fc0",
    "000003c00300001f80",
    "000003800000000410",
    "000003000000000020",
    "000002000000000000",
    "000000000000000000",
    "000000000000000000",
    "00003fff803ffffc00",
    "03fffffffffffffffc",
    "3ffffffffffffffffe",
]

const GRID_COLS = 72
const GRID_ROWS = 36
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))
const TILT_X = 0.28
const TILT_Z = -0.12
const ROTATION_SPEED = 0.000095

type GlobePoint = {
    x: number,
    y: number,
    z: number,
    size: number,
    energy: number,
    kind: 0 | 1 | 2,
    phase: number,
}

type StarPoint = {
    u: number,
    v: number,
    size: number,
    alpha: number,
    phase: number,
}

function decodeLandGrid() {
    const grid = new Uint8Array(GRID_ROWS * GRID_COLS)

    for (let r = 0; r < GRID_ROWS; r++) {
        const hex = EARTH_BITMAP[r]
        for (let c = 0; c < 18; c++) {
            const nibble = parseInt(hex[c], 16)
            const base = r * GRID_COLS + c * 4
            grid[base] = (nibble >> 3) & 1
            grid[base + 1] = (nibble >> 2) & 1
            grid[base + 2] = (nibble >> 1) & 1
            grid[base + 3] = nibble & 1
        }
    }

    return grid
}

function sampleLand(grid: Uint8Array, lat: number, lon: number) {
    const rowFloat = ((90 - lat) / 180) * (GRID_ROWS - 1)
    const colFloat = (((lon + 180) % 360 + 360) % 360 / 360) * GRID_COLS

    const r0 = Math.max(0, Math.min(GRID_ROWS - 1, Math.floor(rowFloat)))
    const r1 = Math.max(0, Math.min(GRID_ROWS - 1, r0 + 1))
    const fr = rowFloat - r0

    const c0 = Math.floor(colFloat) % GRID_COLS
    const c1 = (c0 + 1) % GRID_COLS
    const fc = colFloat - Math.floor(colFloat)

    const v00 = grid[r0 * GRID_COLS + c0]
    const v10 = grid[r0 * GRID_COLS + c1]
    const v01 = grid[r1 * GRID_COLS + c0]
    const v11 = grid[r1 * GRID_COLS + c1]

    const top = v00 + (v10 - v00) * fc
    const bottom = v01 + (v11 - v01) * fc

    return top + (bottom - top) * fr
}

function hashUnit(seed: number) {
    const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453
    return x - Math.floor(x)
}

function buildGlobePoints() {
    const grid = decodeLandGrid()
    const points: GlobePoint[] = []
    const total = 14500

    for (let i = 0; i < total; i++) {
        const yBase = 1 - (i / (total - 1)) * 2
        const radial = Math.sqrt(Math.max(0, 1 - yBase * yBase))
        const theta = GOLDEN_ANGLE * i

        const jitterLat = (hashUnit(i * 3.1) - 0.5) * 1.15
        const jitterLon = (hashUnit(i * 7.7) - 0.5) * 1.45

        const baseLat = (Math.asin(yBase) * 180) / Math.PI + jitterLat
        const lat = Math.max(-89.5, Math.min(89.5, baseLat))
        const lon = ((((theta * 180) / Math.PI + jitterLon) % 360) + 540) % 360 - 180

        const density = sampleLand(grid, lat, lon)
        const rand = hashUnit(i * 13.37)
        const cluster = hashUnit(Math.floor((lat + 90) * 1.4) * 31 + Math.floor((lon + 180) * 1.4) * 17)

        if (density >= 0.28) {
            const isCoast = density < 0.66
            const isHub = !isCoast && cluster > 0.68 && rand > 0.62
            const latRad = (lat * Math.PI) / 180
            const lonRad = (lon * Math.PI) / 180
            const cosLat = Math.cos(latRad)

            points.push({
                x: cosLat * Math.cos(lonRad),
                y: Math.sin(latRad),
                z: cosLat * Math.sin(lonRad),
                size: isHub ? 1.95 : isCoast ? 1.55 : 0.95 + rand * 0.55,
                energy: isHub ? 1 : isCoast ? 0.92 : 0.45 + rand * 0.45,
                kind: isHub ? 2 : isCoast ? 1 : 0,
                phase: rand * Math.PI * 2,
            })
        } else if (rand > 0.955 && radial > 0.12) {
            const latRad = (lat * Math.PI) / 180
            const lonRad = (lon * Math.PI) / 180
            const cosLat = Math.cos(latRad)

            points.push({
                x: cosLat * Math.cos(lonRad),
                y: Math.sin(latRad),
                z: cosLat * Math.sin(lonRad),
                size: 0.85,
                energy: 0.22,
                kind: 0,
                phase: rand * Math.PI * 2,
            })
        }
    }

    return points
}

function buildStars() {
    const stars: StarPoint[] = []

    for (let i = 0; i < 85; i++) {
        stars.push({
            u: hashUnit(i * 5.17),
            v: hashUnit(i * 9.41),
            size: 0.65 + hashUnit(i * 2.83) * 1.2,
            alpha: 0.15 + hashUnit(i * 11.19) * 0.38,
            phase: hashUnit(i * 17.63) * Math.PI * 2,
        })
    }

    return stars
}

export default function AuthGlobe() {
    const canvasRef = useRef<HTMLCanvasElement>(null)

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return undefined

        const ctx = canvas.getContext("2d")
        if (!ctx) return undefined

        const container = canvas.parentElement ?? canvas
        const points = buildGlobePoints()
        const stars = buildStars()
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")

        const cosTiltX = Math.cos(TILT_X)
        const sinTiltX = Math.sin(TILT_X)
        const cosTiltZ = Math.cos(TILT_Z)
        const sinTiltZ = Math.sin(TILT_Z)

        let width = 0
        let height = 0
        let dpr = 1
        let frameId = 0
        let angle = -1.15
        let lastTime = performance.now()

        const syncSize = () => {
            const rect = container.getBoundingClientRect()
            width = Math.max(1, Math.round(rect.width || window.innerWidth))
            height = Math.max(1, Math.round(rect.height || window.innerHeight))
            dpr = Math.min(window.devicePixelRatio || 1, 2)

            canvas.width = Math.round(width * dpr)
            canvas.height = Math.round(height * dpr)
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        }

        const renderFrame = (now: number) => {
            if (width <= 1 || height <= 1) {
                syncSize()
            }

            const dt = Math.min(48, Math.max(0, now - lastTime))
            lastTime = now

            if (!reducedMotion.matches) {
                angle += dt * ROTATION_SPEED
            }

            ctx.clearRect(0, 0, width, height)

            const isDesktop = window.matchMedia("(min-width: 1024px)").matches
            const isTablet = window.matchMedia("(min-width: 768px)").matches && !isDesktop
            const isRtl = getComputedStyle(container).direction === "rtl"
            const edgeFactor = isDesktop ? 0.98 : isTablet ? 0.96 : 0.98
            const lightSign = isRtl ? -1 : 1

            const cx = isRtl ? width * (1 - edgeFactor) : width * edgeFactor

            const cy = height * 0.5

            const radius = isDesktop
                ? Math.min(Math.max(height * 0.58, width * 0.64), height * 0.72)
                : isTablet
                    ? Math.max(height * 0.48, width * 0.62)
                    : Math.max(height * 0.45, width * 0.8)

            const timeSec = now * 0.001

            for (let i = 0; i < stars.length; i++) {
                const s = stars[i]
                const sx = s.u * width
                const sy = s.v * height
                const dx = sx - cx
                const dy = sy - cy
                if (dx * dx + dy * dy < radius * radius * 1.04) continue

                const twinkle = reducedMotion.matches ? 1 : 0.72 + 0.28 * Math.sin(timeSec * 0.9 + s.phase)
                ctx.fillStyle = `rgba(227, 238, 250, ${(s.alpha * twinkle).toFixed(3)})`
                ctx.beginPath()
                ctx.arc(sx, sy, s.size, 0, Math.PI * 2)
                ctx.fill()
            }

            const ambientGlow = ctx.createRadialGradient(
                cx - lightSign * radius * 0.35,
                cy,
                radius * 0.35,
                cx,
                cy,
                radius * 1.28
            )
            ambientGlow.addColorStop(0, "rgba(146, 187, 225, 0.28)")
            ambientGlow.addColorStop(0.6, "rgba(75, 119, 160, 0.18)")
            ambientGlow.addColorStop(1, "rgba(36, 52, 71, 0)")
            ctx.fillStyle = ambientGlow
            ctx.beginPath()
            ctx.arc(cx, cy, radius * 1.28, 0, Math.PI * 2)
            ctx.fill()

            const coreFill = ctx.createRadialGradient(
                cx - lightSign * radius * 0.42,
                cy - radius * 0.16,
                radius * 0.08,
                cx,
                cy,
                radius
            )
            coreFill.addColorStop(0, "rgba(42, 70, 98, 0.84)")
            coreFill.addColorStop(0.62, "rgba(22, 38, 56, 0.9)")
            coreFill.addColorStop(1, "rgba(35, 65, 95, 0.95)")
            ctx.fillStyle = coreFill
            ctx.beginPath()
            ctx.arc(cx, cy, radius, 0, Math.PI * 2)
            ctx.fill()

            const cosY = Math.cos(angle)
            const sinY = Math.sin(angle)
            const scaleFactor = Math.max(0.85, Math.min(1.38, radius / 420))

            for (let pass = 0; pass < 2; pass++) {
                for (let i = 0; i < points.length; i++) {
                    const p = points[i]

                    const x1 = p.x * cosY - p.z * sinY
                    const z1 = p.x * sinY + p.z * cosY

                    const y2 = p.y * cosTiltX - z1 * sinTiltX
                    const z2 = p.y * sinTiltX + z1 * cosTiltX

                    if (pass === 0 && z2 >= 0) continue
                    if (pass === 1 && z2 < 0) continue

                    const x3 = x1 * cosTiltZ - y2 * sinTiltZ
                    const y3 = x1 * sinTiltZ + y2 * cosTiltZ

                    const perspective = 1 / (1 - z2 * 0.14)
                    const px = cx + x3 * radius * perspective
                    const py = cy - y3 * radius * perspective

                    if (px < -12 || px > width + 12 || py < -12 || py > height + 12) continue

                    if (pass === 0) {
                        const backAlpha = (0.06 + (1 + z2) * 0.09) * p.energy
                        if (backAlpha < 0.025) continue

                        ctx.fillStyle = `rgba(164, 201, 235, ${backAlpha.toFixed(3)})`
                        const r = Math.max(0.7, p.size * 0.72 * scaleFactor)
                        ctx.fillRect(px - r * 0.5, py - r * 0.5, r, r)
                        continue
                    }

                    const rimFactor = Math.pow(Math.max(0, 1 - z2), 1.75)
                    const innerHorizon = Math.max(0, -lightSign * x3)
                    const rimLight = rimFactor * (0.25 + innerHorizon * 0.95)
                    const sunFacing = Math.max(0, -lightSign * x3 * 0.62 + y3 * 0.18 + z2 * 0.62)
                    const shimmer = reducedMotion.matches
                        ? 1
                        : 0.92 + 0.08 * Math.sin(timeSec * 1.6 + p.phase)

                    const alpha = Math.min(
                        1,
                        (0.3 + z2 * 0.48 + sunFacing * 0.28 + rimLight * 0.72) * p.energy * shimmer
                    )
                    const dotRadius = p.size * (0.78 + z2 * 0.3 + rimLight * 0.3) * scaleFactor

                    if (p.kind === 2 || rimLight > 0.32) {
                        ctx.fillStyle = `rgba(240, 246, 252, ${alpha.toFixed(3)})`
                    } else if (p.kind === 1) {
                        ctx.fillStyle = `rgba(196, 220, 244, ${alpha.toFixed(3)})`
                    } else {
                        ctx.fillStyle = `rgba(146, 187, 225, ${alpha.toFixed(3)})`
                    }

                    if (dotRadius <= 1.25 && p.kind === 0 && rimLight <= 0.32) {
                        const d = dotRadius * 1.75
                        ctx.fillRect(px - d * 0.5, py - d * 0.5, d, d)
                    } else {
                        ctx.beginPath()
                        ctx.arc(px, py, dotRadius, 0, Math.PI * 2)
                        ctx.fill()
                    }

                    if ((p.kind === 2 && z2 > 0.18) || rimLight > 0.42) {
                        ctx.fillStyle = `rgba(164, 201, 235, ${(alpha * 0.26).toFixed(3)})`
                        ctx.beginPath()
                        ctx.arc(px, py, dotRadius * 2.35, 0, Math.PI * 2)
                        ctx.fill()
                    }
                }
            }

            const rimGlow = ctx.createLinearGradient(
                cx - lightSign * radius,
                cy,
                cx + lightSign * radius * 0.2,
                cy
            )
            rimGlow.addColorStop(0, "rgba(227, 238, 250, 0.78)")
            rimGlow.addColorStop(0.35, "rgba(164, 201, 235, 0.32)")
            rimGlow.addColorStop(1, "rgba(75, 119, 160, 0.06)")

            ctx.save()
            ctx.shadowColor = "rgba(164, 201, 235, 0.65)"
            ctx.shadowBlur = 18
            ctx.strokeStyle = rimGlow
            ctx.lineWidth = 1.6
            ctx.beginPath()
            ctx.arc(cx, cy, radius + 0.5, 0, Math.PI * 2)
            ctx.stroke()
            ctx.restore()

            if (!reducedMotion.matches && !document.hidden) {
                frameId = window.requestAnimationFrame(renderFrame)
            }
        }

        const startLoop = () => {
            window.cancelAnimationFrame(frameId)
            lastTime = performance.now()
            renderFrame(lastTime)
        }

        const handleResize = () => {
            syncSize()
            renderFrame(performance.now())
        }

        const handleVisibility = () => {
            if (document.hidden) {
                window.cancelAnimationFrame(frameId)
            } else {
                startLoop()
            }
        }

        const observer = new ResizeObserver(handleResize)

        syncSize()
        observer.observe(container)
        window.addEventListener("resize", handleResize)
        reducedMotion.addEventListener("change", startLoop)
        document.addEventListener("visibilitychange", handleVisibility)
        startLoop()

        return () => {
            window.cancelAnimationFrame(frameId)
            observer.disconnect()
            window.removeEventListener("resize", handleResize)
            reducedMotion.removeEventListener("change", startLoop)
            document.removeEventListener("visibilitychange", handleVisibility)
        }
    }, [])

    return (
        <canvas ref={canvasRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 block h-full w-full"
        />
    )
}
