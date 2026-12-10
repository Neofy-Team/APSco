"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import type { CSSProperties } from "react"
import { PULSE_READY_EVENT, getPulseCompletionTime } from "@/lib/headerPulse"
import "./HeaderAssemblyMotion.css"

const DESKTOP_QUERY = "(min-width: 1024px)"
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)"
const FALLBACK_NAV_DURATION_MS = 4020
const POST_PULSE_BUFFER_MS = 45
const DEFAULT_STAGE_WIDTH = 840
const STAGE_HEIGHT = 39
const MIN_STAGE_WIDTH = 540
const ROLLER_SPACING = 24

function clamp(value: number, min: number, max: number) {
    return Math.max(min, Math.min(max, value))
}

export default function HeaderAssemblyMotion() {
    const rootRef = useRef<HTMLDivElement>(null)
    const hasStartedRef = useRef(false)
    const [running, setRunning] = useState(false)
    const [stageW, setStageW] = useState(DEFAULT_STAGE_WIDTH)

    useEffect(() => {
        const root = rootRef.current
        const header = root?.closest("header")

        if (!root || !header) return undefined

        const desktop = window.matchMedia(DESKTOP_QUERY)
        const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY)
        let timerId = 0

        const clearPending = () => {
            if (timerId) {
                window.clearTimeout(timerId)
                timerId = 0
            }
        }

        const scheduleAssembly = (completionAt: number) => {
            if (hasStartedRef.current || reducedMotion.matches || !desktop.matches) return

            clearPending()
            const waitMs = Math.max(0, completionAt - performance.now()) + POST_PULSE_BUFFER_MS

            timerId = window.setTimeout(() => {
                timerId = 0
                if (hasStartedRef.current || reducedMotion.matches || !desktop.matches) return
                hasStartedRef.current = true
                setRunning(true)
            }, waitMs)
        }

        const syncWithHeader = () => {
            if (reducedMotion.matches) {
                clearPending()
                return
            }

            if (hasStartedRef.current || !desktop.matches) return

            const completionAt = getPulseCompletionTime(header)
            if (completionAt !== null) {
                scheduleAssembly(completionAt)
            } else {
                scheduleAssembly(performance.now() + FALLBACK_NAV_DURATION_MS)
            }
        }

        const handlePulseReady = (event: Event) => {
            const detail = (event as CustomEvent<{ completionAt: number }>).detail
            if (detail && typeof detail.completionAt === "number") {
                scheduleAssembly(detail.completionAt)
            }
        }

        const handleReducedChange = () => {
            if (reducedMotion.matches) {
                clearPending()
            } else if (!hasStartedRef.current) {
                syncWithHeader()
            }
        }

        const sizeObserver = new ResizeObserver((entries) => {
            for (const entry of entries) {
                const { width, height } = entry.contentRect
                if (width < 80 || height < 20) continue

                const normalized = Math.max(MIN_STAGE_WIDTH, Math.round((width / height) * STAGE_HEIGHT))
                setStageW((current) => (Math.abs(current - normalized) >= 2 ? normalized : current))
            }
        })

        sizeObserver.observe(root)
        header.addEventListener(PULSE_READY_EVENT, handlePulseReady)
        reducedMotion.addEventListener("change", handleReducedChange)
        syncWithHeader()

        return () => {
            clearPending()
            sizeObserver.disconnect()
            header.removeEventListener(PULSE_READY_EVENT, handlePulseReady)
            reducedMotion.removeEventListener("change", handleReducedChange)
        }
    }, [])

    const infeedRun = Math.round(clamp(stageW * 0.1, 52, 92))
    const outfeedRun = Math.round(clamp(stageW * 0.16, 94, 144))
    const platLeft = 19 + infeedRun
    const platRight = stageW - 19 - outfeedRun
    const platWidth = platRight - platLeft

    const s2X = platLeft + 88
    const s4X = platRight - 96
    const s3X = Math.round((s2X + s4X) / 2)
    const departurePadX = Math.round((platRight + stageW - 19) / 2)
    const preScanX = Math.round(19 + infeedRun * 0.5)

    const infeedOffset = -(s2X - 6)
    const s3Offset = s3X - s2X
    const s4Offset = s4X - s2X
    const waveOffset = departurePadX - s2X
    const exitOffset = stageW - 12 - s2X

    const rollers = useMemo(() => {
        const positions: number[] = []
        for (let x = 28; x <= stageW - 26; x += ROLLER_SPACING) {
            positions.push(x)
        }
        return positions
    }, [stageW])

    const stanchions = useMemo(() => {
        const positions: number[] = []
        for (let x = 36; x <= stageW - 36; x += 42) {
            if (x < platLeft - 6 || x > platRight + 6) {
                positions.push(x)
            }
        }
        return positions
    }, [stageW, platLeft, platRight])

    const deckBays = useMemo(() => {
        const segments: number[] = []
        for (let x = platLeft + 24; x <= platRight - 44; x += 56) {
            segments.push(x)
        }
        return segments
    }, [platLeft, platRight])

    const stageVars = {
        "--infeed-x": `${infeedOffset}px`,
        "--s3-x": `${s3Offset}px`,
        "--s4-x": `${s4Offset}px`,
        "--wave-x": `${waveOffset}px`,
        "--exit-x": `${exitOffset}px`,
    } as CSSProperties

    return (
        <div
            ref={rootRef}
            data-state={running ? "running" : "idle"}
            aria-hidden="true"
            className="header-assembly circuit-obstacle hidden lg:block"
        >
            <svg
                dir="ltr"
                viewBox={`0 0 ${stageW} ${STAGE_HEIGHT}`}
                preserveAspectRatio="xMidYMax meet"
                fill="none"
                style={stageVars}
                className="header-assembly-stage"
            >
                <defs>
                    <linearGradient id="apsco-brushed-silver" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#EFF4F9" />
                        <stop offset="36%" stopColor="#C9D3DF" />
                        <stop offset="72%" stopColor="#94A1B2" />
                        <stop offset="100%" stopColor="#D7E0EB" />
                    </linearGradient>

                    <linearGradient id="apsco-silver-vertical" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#E8EFF6" />
                        <stop offset="48%" stopColor="#B8C4D2" />
                        <stop offset="100%" stopColor="#7C899A" />
                    </linearGradient>

                    <linearGradient id="apsco-titanium" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#9DAAB9" />
                        <stop offset="45%" stopColor="#657384" />
                        <stop offset="82%" stopColor="#424E5D" />
                        <stop offset="100%" stopColor="#7B8899" />
                    </linearGradient>

                    <linearGradient id="apsco-graphite" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#333F4E" />
                        <stop offset="45%" stopColor="#1E2733" />
                        <stop offset="100%" stopColor="#0F1720" />
                    </linearGradient>

                    <linearGradient id="apsco-bench-top" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#505E70" />
                        <stop offset="18%" stopColor="#8D9CAD" />
                        <stop offset="50%" stopColor="#CAD4E0" />
                        <stop offset="82%" stopColor="#8796A8" />
                        <stop offset="100%" stopColor="#4E5C6D" />
                    </linearGradient>

                    <linearGradient id="apsco-conveyor-rail" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#5C6B7E" />
                        <stop offset="42%" stopColor="#2A3544" />
                        <stop offset="100%" stopColor="#121A24" />
                    </linearGradient>

                    <radialGradient id="apsco-neural-glow" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#EBF4FD" stopOpacity="1" />
                        <stop offset="40%" stopColor="#92BBE1" stopOpacity="0.9" />
                        <stop offset="76%" stopColor="#4B77A0" stopOpacity="0.34" />
                        <stop offset="100%" stopColor="#4B77A0" stopOpacity="0" />
                    </radialGradient>

                    <filter id="apsco-soft-blue" x="-90%" y="-90%" width="280%" height="280%">
                        <feGaussianBlur stdDeviation="1" result="blur" />
                        <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>

                <g>
                    <rect
                        x="0"
                        y="33.2"
                        width={stageW}
                        height="5.2"
                        fill="url(#apsco-conveyor-rail)"
                    />
                    <rect
                        x="14"
                        y="30.8"
                        width={stageW - 28}
                        height="2.4"
                        fill="#1C2633"
                    />
                    <line
                        x1="14"
                        y1="30.8"
                        x2={stageW - 14}
                        y2="30.8"
                        stroke="#68788C"
                        strokeOpacity="0.7"
                        strokeWidth="0.65"
                    />
                    <line
                        x1="0"
                        y1="33.2"
                        x2={stageW}
                        y2="33.2"
                        stroke="#79889B"
                        strokeOpacity="0.58"
                        strokeWidth="0.55"
                    />
                    <line
                        x1="0"
                        y1="38.2"
                        x2={stageW}
                        y2="38.2"
                        stroke="#415062"
                        strokeOpacity="0.7"
                        strokeWidth="0.6"
                    />
                    <line
                        x1="16"
                        y1="31.95"
                        x2={stageW - 16}
                        y2="31.95"
                        stroke="#92BBE1"
                        strokeOpacity="0.48"
                        strokeWidth="0.75"
                        className="conveyor-belt-flow"
                    />

                    {stanchions.map((sx) => (
                        <line
                            key={sx}
                            x1={sx}
                            y1="31.1"
                            x2={sx}
                            y2="33.1"
                            stroke="#506073"
                            strokeOpacity="0.55"
                            strokeWidth="0.8"
                        />
                    ))}

                    {rollers.map((rx) => (
                        <g key={rx}>
                            <circle cx={rx} cy="35.75" r="1.2" fill="#17202B" stroke="#5D6C7F" strokeWidth="0.4" />
                            <circle cx={rx} cy="35.75" r="0.42" fill="#8E9DAE" />
                        </g>
                    ))}

                    <g transform={`translate(${preScanX} 0)`}>
                        <path
                            d="M -6.5 30.8 V 11.4 L -4.6 9.8 H 4.6 L 6.5 11.4 V 30.8"
                            stroke="#566679"
                            strokeOpacity="0.62"
                            strokeWidth="0.85"
                            fill="none"
                        />
                        <rect x="-3.8" y="9.2" width="7.6" height="1.6" rx="0.4" fill="url(#apsco-titanium)" />
                        <line
                            x1="0"
                            y1="10.9"
                            x2="0"
                            y2="30.4"
                            stroke="#92BBE1"
                            strokeWidth="0.9"
                            strokeDasharray="2 1.5"
                            className="infeed-scan-beam"
                        />
                    </g>

                    <g>
                        <path
                            d="M -11 30.9 L -8.5 30.1 H 8.5 L 11 30.9 Z"
                            transform={`translate(${departurePadX} 0)`}
                            fill="url(#apsco-titanium)"
                            stroke="#4E5D70"
                            strokeWidth="0.4"
                        />
                        <line
                            x1={departurePadX - 7}
                            y1="30.5"
                            x2={departurePadX + 7}
                            y2="30.5"
                            stroke="#BCE0FD"
                            strokeWidth="0.8"
                            strokeLinecap="round"
                            className="departure-pad-glow"
                        />
                    </g>

                    <path
                        d={`M ${platLeft - 4} 33.2 L ${platLeft} 31.3 H ${platRight} L ${platRight + 4} 33.2 V 38.2 H ${platLeft - 4} Z`}
                        fill="url(#apsco-graphite)"
                        stroke="#637386"
                        strokeWidth="0.55"
                    />
                    <rect
                        x={platLeft}
                        y="30.75"
                        width={platWidth}
                        height="1.6"
                        rx="0.45"
                        fill="url(#apsco-bench-top)"
                        stroke="#313D4C"
                        strokeWidth="0.35"
                    />
                    <line
                        x1={s2X}
                        y1="31.55"
                        x2={s4X}
                        y2="31.55"
                        stroke="#141D28"
                        strokeWidth="0.85"
                    />

                    {deckBays.map((bx) => (
                        <g key={bx}>
                            <rect
                                x={bx}
                                y="34.4"
                                width="36"
                                height="2"
                                rx="0.45"
                                fill="#121A24"
                                stroke="#455466"
                                strokeWidth="0.35"
                            />
                            <line
                                x1={bx + 6}
                                y1="35.4"
                                x2={bx + 30}
                                y2="35.4"
                                stroke="#7DA8D0"
                                strokeOpacity="0.46"
                                strokeWidth="0.6"
                            />
                        </g>
                    ))}
                </g>

                <g transform={`translate(${s2X} 0)`}>
                    <path
                        d="M -39.5 31.0 L -38.2 30.35 H -25.8 L -24.5 31.0 Z"
                        fill="url(#apsco-titanium)"
                        stroke="#3A4656"
                        strokeWidth="0.38"
                    />
                    <rect x="-25.5" y="29.1" width="1.2" height="1.45" rx="0.25" fill="#7DA8D0" opacity="0.65" />

                    <path
                        d="M -15.5 31.05 L -13.8 30.35 H 13.8 L 15.5 31.05 Z"
                        fill="url(#apsco-brushed-silver)"
                        stroke="#3D4958"
                        strokeWidth="0.42"
                    />
                    <line x1="-10" y1="30.7" x2="10" y2="30.7" stroke="#7DA8D0" strokeOpacity="0.6" strokeWidth="0.5" />
                    <rect x="-12.8" y="29.45" width="2.1" height="1.15" rx="0.3" fill="url(#apsco-titanium)" className="s2-clamp-l" />
                    <rect x="10.7" y="29.45" width="2.1" height="1.15" rx="0.3" fill="url(#apsco-titanium)" className="s2-clamp-r" />

                    <g>
                        <path
                            d="M -68.5 31.05 L -67 30.2 H -57 L -55.5 31.05 Z"
                            fill="url(#apsco-graphite)"
                            stroke="#6A798B"
                            strokeWidth="0.45"
                        />
                        <rect x="-66.2" y="29.2" width="8.4" height="1.25" rx="0.35" fill="url(#apsco-titanium)" />

                        <g className="arm1-shoulder">
                            <path
                                d="M -63.8 30.2 L -68.7 10.1 L -65.3 9.5 L -60.2 30.2 Z"
                                fill="url(#apsco-titanium)"
                                stroke="#293341"
                                strokeWidth="0.42"
                            />
                            <line x1="-64.2" y1="27.2" x2="-67.3" y2="12.6" stroke="#CAD4E0" strokeOpacity="0.55" strokeWidth="0.5" />
                            <circle cx="-62" cy="30.2" r="2.3" fill="url(#apsco-brushed-silver)" stroke="#2D3846" strokeWidth="0.45" />
                            <circle cx="-62" cy="30.2" r="0.92" fill="#1A232F" />

                            <g className="arm1-elbow">
                                <path
                                    d="M -67.2 8.55 L -39.1 5.65 L -38.9 7.95 L -66.8 11.05 Z"
                                    fill="url(#apsco-silver-vertical)"
                                    stroke="#313D4C"
                                    strokeWidth="0.4"
                                />
                                <line x1="-64.2" y1="9.45" x2="-41.5" y2="7.05" stroke="#4B77A0" strokeOpacity="0.48" strokeWidth="0.45" />
                                <circle cx="-67" cy="9.8" r="1.9" fill="url(#apsco-brushed-silver)" stroke="#2A3442" strokeWidth="0.42" />
                                <circle cx="-67" cy="9.8" r="0.75" fill="#1E2733" />

                                <g className="arm1-wrist">
                                    <rect x="-39.3" y="5.35" width="2.8" height="2.9" rx="0.45" fill="url(#apsco-graphite)" stroke="#6E7D8F" strokeWidth="0.35" />

                                    <path
                                        d="M -36.8 5.55 H -30.2 L -28.6 6.35 H -36.6 Z"
                                        fill="url(#apsco-brushed-silver)"
                                        stroke="#2E3947"
                                        strokeWidth="0.32"
                                        className="arm1-jaw-top"
                                    />
                                    <path
                                        d="M -36.8 8.05 H -30.2 L -28.6 7.25 H -36.6 Z"
                                        fill="url(#apsco-brushed-silver)"
                                        stroke="#2E3947"
                                        strokeWidth="0.32"
                                        className="arm1-jaw-bot"
                                    />

                                    <circle cx="-39" cy="6.8" r="1.4" fill="url(#apsco-brushed-silver)" stroke="#2A3442" strokeWidth="0.38" />
                                    <circle cx="-39" cy="6.8" r="0.54" fill="#1A232F" />
                                </g>
                            </g>
                        </g>
                    </g>

                    <g>
                        <path
                            d="M 19.6 31.05 L 21 30.2 H 29 L 30.4 31.05 Z"
                            fill="url(#apsco-graphite)"
                            stroke="#687789"
                            strokeWidth="0.45"
                        />
                        <rect x="21.6" y="29.3" width="6.8" height="1.15" rx="0.35" fill="url(#apsco-titanium)" />

                        <g className="arm2-shoulder">
                            <path
                                d="M 23.3 30.2 L 27.4 17.9 L 30.6 18.5 L 26.7 30.2 Z"
                                fill="url(#apsco-graphite)"
                                stroke="#5A697B"
                                strokeWidth="0.4"
                            />
                            <line x1="25.9" y1="28.1" x2="28.8" y2="19.6" stroke="#92BBE1" strokeOpacity="0.6" strokeWidth="0.55" />
                            <circle cx="25" cy="30.2" r="2" fill="url(#apsco-brushed-silver)" stroke="#2D3846" strokeWidth="0.42" />
                            <circle cx="25" cy="30.2" r="0.8" fill="#1A232F" />

                            <g className="arm2-elbow">
                                <path
                                    d="M 29.2 16.95 L 16.5 14.05 L 16.3 16.35 L 28.8 19.45 Z"
                                    fill="url(#apsco-titanium)"
                                    stroke="#2D3846"
                                    strokeWidth="0.38"
                                />
                                <circle cx="29" cy="18.2" r="1.65" fill="url(#apsco-brushed-silver)" stroke="#2A3442" strokeWidth="0.4" />
                                <circle cx="29" cy="18.2" r="0.64" fill="#1E2733" />

                                <g className="arm2-wrist">
                                    <rect x="14.3" y="13.8" width="2.4" height="2.8" rx="0.45" fill="url(#apsco-graphite)" stroke="#728193" strokeWidth="0.35" />

                                    <path
                                        d="M 14.6 14.1 H 11.2 L 10.0 14.8 H 14.5 Z"
                                        fill="url(#apsco-brushed-silver)"
                                        stroke="#2E3947"
                                        strokeWidth="0.3"
                                        className="arm2-jaw-top"
                                    />
                                    <path
                                        d="M 14.6 16.3 H 11.2 L 10.0 15.6 H 14.5 Z"
                                        fill="url(#apsco-brushed-silver)"
                                        stroke="#2E3947"
                                        strokeWidth="0.3"
                                        className="arm2-jaw-bot"
                                    />

                                    <circle cx="16.5" cy="15.2" r="1.25" fill="url(#apsco-brushed-silver)" stroke="#2A3442" strokeWidth="0.36" />
                                    <circle cx="16.5" cy="15.2" r="0.48" fill="#1A232F" />
                                </g>
                            </g>
                        </g>
                    </g>

                    <g className="platform-puck">
                        <rect
                            x="-8.5"
                            y="30.25"
                            width="17"
                            height="1.2"
                            rx="0.4"
                            fill="url(#apsco-graphite)"
                            stroke="#92BBE1"
                            strokeOpacity="0.7"
                            strokeWidth="0.38"
                        />
                        <line x1="-5.5" y1="30.85" x2="5.5" y2="30.85" stroke="#BCE0FD" strokeWidth="0.5" />
                    </g>
                </g>

                <g transform={`translate(${s3X} 0)`}>
                    <path
                        d="M -15.5 31.05 L -13.8 30.35 H 13.8 L 15.5 31.05 Z"
                        fill="url(#apsco-brushed-silver)"
                        stroke="#3D4958"
                        strokeWidth="0.42"
                    />
                    <line x1="-10" y1="30.7" x2="10" y2="30.7" stroke="#7DA8D0" strokeOpacity="0.6" strokeWidth="0.5" />
                    <rect x="-12.8" y="29.45" width="2.1" height="1.15" rx="0.3" fill="url(#apsco-titanium)" className="s3-clamp-l" />
                    <rect x="10.7" y="29.45" width="2.1" height="1.15" rx="0.3" fill="url(#apsco-titanium)" className="s3-clamp-r" />

                    <rect x="12.6" y="30.15" width="5.4" height="1.1" rx="0.3" fill="url(#apsco-graphite)" stroke="#5B697B" strokeWidth="0.35" />
                    <rect x="14.55" y="24.1" width="1.5" height="6.25" rx="0.35" fill="url(#apsco-titanium)" />
                    <path d="M 12.2 24.3 H 18.4 L 17.7 25.2 H 12.9 Z" fill="url(#apsco-graphite)" stroke="#6D7C8E" strokeWidth="0.35" />

                    <g className="feeder-module">
                        <rect
                            x="10.8"
                            y="20.6"
                            width="9"
                            height="3.7"
                            rx="1.15"
                            fill="url(#apsco-brushed-silver)"
                            stroke="#414E5E"
                            strokeWidth="0.4"
                        />
                        <rect x="11.9" y="21.4" width="6.8" height="2" rx="0.65" fill="#131B25" />
                        <rect x="12.8" y="22.05" width="1.6" height="0.7" rx="0.3" fill="#2E4156" />
                        <rect x="16.2" y="22.05" width="1.6" height="0.7" rx="0.3" fill="#2E4156" />
                    </g>

                    <g>
                        <path
                            d="M 30 31.05 L 31.5 30.2 H 40.5 L 42 31.05 Z"
                            fill="url(#apsco-graphite)"
                            stroke="#687789"
                            strokeWidth="0.45"
                        />
                        <rect x="32.1" y="29.3" width="7.8" height="1.2" rx="0.35" fill="url(#apsco-titanium)" />

                        <g className="arm3-shoulder">
                            <path
                                d="M 34.3 30.2 L 41.4 13.5 L 44.6 14.1 L 37.7 30.2 Z"
                                fill="url(#apsco-titanium)"
                                stroke="#2A3442"
                                strokeWidth="0.42"
                            />
                            <line x1="36.8" y1="27.8" x2="42.3" y2="15.8" stroke="#C5D0DC" strokeOpacity="0.55" strokeWidth="0.5" />
                            <circle cx="36" cy="30.2" r="2.2" fill="url(#apsco-brushed-silver)" stroke="#2D3846" strokeWidth="0.45" />
                            <circle cx="36" cy="30.2" r="0.9" fill="#1A232F" />

                            <g className="arm3-elbow">
                                <path
                                    d="M 43.2 12.55 L 23.2 8.55 L 22.8 10.65 L 42.8 15.05 Z"
                                    fill="url(#apsco-silver-vertical)"
                                    stroke="#313D4C"
                                    strokeWidth="0.4"
                                />
                                <line x1="40.4" y1="13.25" x2="25.3" y2="10.05" stroke="#4B77A0" strokeOpacity="0.45" strokeWidth="0.42" />
                                <circle cx="43" cy="13.8" r="1.85" fill="url(#apsco-brushed-silver)" stroke="#2A3442" strokeWidth="0.42" />
                                <circle cx="43" cy="13.8" r="0.72" fill="#1E2733" />

                                <g className="arm3-wrist">
                                    <g className="held-head-module">
                                        <rect
                                            x="8.7"
                                            y="7.75"
                                            width="9"
                                            height="3.7"
                                            rx="1.15"
                                            fill="url(#apsco-brushed-silver)"
                                            stroke="#414E5E"
                                            strokeWidth="0.4"
                                        />
                                        <rect x="9.8" y="8.55" width="6.8" height="2" rx="0.65" fill="#131B25" />
                                        <rect x="10.7" y="9.2" width="1.6" height="0.7" rx="0.3" fill="#2E4156" />
                                        <rect x="14.1" y="9.2" width="1.6" height="0.7" rx="0.3" fill="#2E4156" />
                                    </g>

                                    <rect x="20.3" y="8.25" width="2.5" height="2.7" rx="0.45" fill="url(#apsco-graphite)" stroke="#6E7D8F" strokeWidth="0.35" />

                                    <path
                                        d="M 20.8 8.45 H 14.2 L 12.6 9.15 H 20.7 Z"
                                        fill="url(#apsco-brushed-silver)"
                                        stroke="#2E3947"
                                        strokeWidth="0.32"
                                        className="arm3-jaw-top"
                                    />
                                    <path
                                        d="M 20.8 10.75 H 14.2 L 12.6 10.05 H 20.7 Z"
                                        fill="url(#apsco-brushed-silver)"
                                        stroke="#2E3947"
                                        strokeWidth="0.32"
                                        className="arm3-jaw-bot"
                                    />

                                    <circle cx="23" cy="9.6" r="1.35" fill="url(#apsco-brushed-silver)" stroke="#2A3442" strokeWidth="0.38" />
                                    <circle cx="23" cy="9.6" r="0.52" fill="#1A232F" />
                                </g>
                            </g>
                        </g>
                    </g>
                </g>

                <g transform={`translate(${s4X} 0)`}>
                    <path
                        d="M -15.5 31.05 L -13.8 30.35 H 13.8 L 15.5 31.05 Z"
                        fill="url(#apsco-brushed-silver)"
                        stroke="#3D4958"
                        strokeWidth="0.42"
                    />
                    <line x1="-10" y1="30.7" x2="10" y2="30.7" stroke="#7DA8D0" strokeOpacity="0.6" strokeWidth="0.5" />
                    <rect x="-12.8" y="29.45" width="2.1" height="1.15" rx="0.3" fill="url(#apsco-titanium)" className="s4-clamp-l" />
                    <rect x="10.7" y="29.45" width="2.1" height="1.15" rx="0.3" fill="url(#apsco-titanium)" className="s4-clamp-r" />

                    <g>
                        <path
                            d="M 72 31.05 L 73.5 30.2 H 82.5 L 84 31.05 Z"
                            fill="url(#apsco-graphite)"
                            stroke="#687789"
                            strokeWidth="0.45"
                        />
                        <rect x="74.1" y="29.3" width="7.8" height="1.2" rx="0.35" fill="url(#apsco-titanium)" />

                        <g className="arm4-shoulder">
                            <path
                                d="M 76.5 30.2 L 70.6 8.5 L 73.4 7.9 L 79.5 30.2 Z"
                                fill="url(#apsco-titanium)"
                                stroke="#2A3442"
                                strokeWidth="0.4"
                            />
                            <line x1="77.7" y1="28.2" x2="72.5" y2="9.8" stroke="#C5D0DC" strokeOpacity="0.5" strokeWidth="0.45" />
                            <circle cx="78" cy="30.2" r="2.15" fill="url(#apsco-brushed-silver)" stroke="#2E3947" strokeWidth="0.45" />
                            <circle cx="78" cy="30.2" r="0.88" fill="#1A232F" />

                            <g className="arm4-elbow">
                                <path
                                    d="M 72 7.05 L 40 8.15 L 40 10.15 L 72 9.35 Z"
                                    fill="url(#apsco-silver-vertical)"
                                    stroke="#313D4C"
                                    strokeWidth="0.38"
                                />
                                <line x1="69.4" y1="8.15" x2="42.4" y2="9.05" stroke="#7DA8D0" strokeOpacity="0.55" strokeWidth="0.45" />
                                <circle cx="72" cy="8.2" r="1.8" fill="url(#apsco-brushed-silver)" stroke="#2A3442" strokeWidth="0.42" />
                                <circle cx="72" cy="8.2" r="0.72" fill="#1E2733" />

                                <g className="arm4-wrist">
                                    <g className="arm4-laser-group" filter="url(#apsco-soft-blue)">
                                        <line
                                            x1="31.5"
                                            y1="12.2"
                                            x2="10.64"
                                            y2="19.56"
                                            stroke="#7DA8D0"
                                            strokeOpacity="0.55"
                                            strokeWidth="1.7"
                                            strokeLinecap="round"
                                        />
                                        <line
                                            x1="31.5"
                                            y1="12.2"
                                            x2="10.64"
                                            y2="19.56"
                                            stroke="#EBF5FF"
                                            strokeWidth="0.68"
                                            strokeLinecap="round"
                                            className="arm4-laser-pulse"
                                        />
                                        <g className="arm4-laser-hit">
                                            <circle cx="10.64" cy="19.56" r="2.3" fill="url(#apsco-neural-glow)" />
                                            <circle cx="10.64" cy="19.56" r="0.85" fill="#F2F8FF" />
                                        </g>
                                    </g>

                                    <path
                                        d="M 40.3 8.15 L 33.4 10.6 L 34.3 12.75 L 41.1 10.2 Z"
                                        fill="url(#apsco-graphite)"
                                        stroke="#6F7E90"
                                        strokeWidth="0.36"
                                    />
                                    <line x1="36.8" y1="9.6" x2="37.5" y2="11.4" stroke="#92BBE1" strokeWidth="0.5" />
                                    <line x1="35.3" y1="10.15" x2="36.0" y2="11.95" stroke="#92BBE1" strokeWidth="0.5" />
                                    <path
                                        d="M 33.5 10.85 L 31.3 11.85 L 31.7 12.6 L 34.1 12.45 Z"
                                        fill="url(#apsco-brushed-silver)"
                                        stroke="#2D3846"
                                        strokeWidth="0.3"
                                    />
                                    <circle cx="40" cy="9.2" r="1.35" fill="url(#apsco-brushed-silver)" stroke="#2A3442" strokeWidth="0.38" />
                                    <circle cx="40" cy="9.2" r="0.52" fill="#1A232F" />
                                </g>
                            </g>
                        </g>
                    </g>
                </g>

                <g transform={`translate(${s2X} 0)`}>
                    <g className="prod-unit">
                        <g className="prod-walk-bob">
                            <g>
                                <rect
                                    x="-4.8"
                                    y="15.2"
                                    width="9.6"
                                    height="13.8"
                                    rx="1.2"
                                    fill="url(#apsco-titanium)"
                                    stroke="#2A3442"
                                    strokeWidth="0.42"
                                />
                                <rect x="-3.7" y="23.4" width="2.2" height="7.1" rx="0.45" fill="#2A3543" />
                                <rect x="1.5" y="23.4" width="2.2" height="7.1" rx="0.45" fill="#2A3543" />
                                <rect x="-1.6" y="13.4" width="3.2" height="1.9" rx="0.35" fill="url(#apsco-graphite)" stroke="#687789" strokeWidth="0.32" />
                            </g>

                            <g className="prod-armor-frame">
                                <g className="robot-leg-l">
                                    <rect x="-4.5" y="23.1" width="2.5" height="6.2" rx="0.55" fill="url(#apsco-brushed-silver)" stroke="#374352" strokeWidth="0.35" />
                                    <circle cx="-3.25" cy="26.1" r="0.95" fill="url(#apsco-graphite)" stroke="#8B99AA" strokeWidth="0.32" />
                                    <rect x="-5.4" y="29.0" width="4.1" height="1.5" rx="0.45" fill="url(#apsco-titanium)" stroke="#2B3644" strokeWidth="0.35" />
                                </g>

                                <g className="robot-leg-r">
                                    <rect x="2.0" y="23.1" width="2.5" height="6.2" rx="0.55" fill="url(#apsco-brushed-silver)" stroke="#374352" strokeWidth="0.35" />
                                    <circle cx="3.25" cy="26.1" r="0.95" fill="url(#apsco-graphite)" stroke="#8B99AA" strokeWidth="0.32" />
                                    <rect x="1.3" y="29.0" width="4.1" height="1.5" rx="0.45" fill="url(#apsco-titanium)" stroke="#2B3644" strokeWidth="0.35" />
                                </g>

                                <rect x="-5" y="21.5" width="10" height="2" rx="0.55" fill="url(#apsco-titanium)" stroke="#2E3947" strokeWidth="0.35" />

                                <rect
                                    x="-6.2"
                                    y="14.3"
                                    width="12.4"
                                    height="7.6"
                                    rx="1.45"
                                    fill="url(#apsco-brushed-silver)"
                                    stroke="#364252"
                                    strokeWidth="0.45"
                                />
                                <path d="M -4.9 15.1 H 4.9 L 4.1 20.9 H -4.1 Z" fill="url(#apsco-titanium)" opacity="0.34" />
                                <line x1="-4.8" y1="18.1" x2="-2.7" y2="18.1" stroke="#34404F" strokeWidth="0.4" />
                                <line x1="2.7" y1="18.1" x2="4.8" y2="18.1" stroke="#34404F" strokeWidth="0.4" />
                            </g>

                            <circle cx="0" cy="17.8" r="2.35" fill="url(#apsco-graphite)" stroke="#748395" strokeWidth="0.42" />
                            <circle cx="0" cy="17.8" r="1.35" fill="#121A24" stroke="#455364" strokeWidth="0.32" />

                            <path
                                d="M 0 15.4 V 13.5 M -2.4 17.8 H -5.8 M 2.4 17.8 H 5.8 M 0 20.2 V 22.4"
                                stroke="#92BBE1"
                                strokeWidth="0.55"
                                strokeLinecap="round"
                                className="prod-neural-trace"
                            />

                            <g className="prod-core-glow" filter="url(#apsco-soft-blue)">
                                <circle cx="0" cy="17.8" r="2.45" fill="url(#apsco-neural-glow)" />
                                <circle cx="0" cy="17.8" r="1.28" stroke="#D3E5F7" strokeWidth="0.5" fill="none" />
                                <circle cx="0" cy="17.8" r="0.64" fill="#EBF4FD" />
                            </g>

                            <g className="prod-upper-body">
                                <g className="robot-arm-l">
                                    <circle cx="-6.6" cy="15.6" r="1.25" fill="url(#apsco-titanium)" stroke="#2A3442" strokeWidth="0.36" />
                                    <path
                                        d="M -7.4 15.8 L -8.1 19.6 L -6.6 19.7 L -6.0 15.9 Z"
                                        fill="url(#apsco-brushed-silver)"
                                        stroke="#384454"
                                        strokeWidth="0.34"
                                    />
                                    <circle cx="-7.4" cy="19.6" r="0.95" fill="url(#apsco-graphite)" stroke="#7F8E9F" strokeWidth="0.32" />
                                    <path
                                        d="M -8.1 19.7 L -8.4 23.2 L -7.0 23.2 L -6.7 19.7 Z"
                                        fill="url(#apsco-brushed-silver)"
                                        stroke="#384454"
                                        strokeWidth="0.34"
                                    />
                                    <rect x="-8.8" y="23.1" width="2" height="1.35" rx="0.35" fill="url(#apsco-titanium)" stroke="#2C3745" strokeWidth="0.3" />
                                    <line x1="-8.55" y1="24.45" x2="-8.65" y2="25.65" stroke="#CFD8E3" strokeWidth="0.48" strokeLinecap="round" />
                                    <line x1="-7.85" y1="24.45" x2="-7.85" y2="25.8" stroke="#CFD8E3" strokeWidth="0.48" strokeLinecap="round" />
                                    <line x1="-7.15" y1="24.45" x2="-7.05" y2="25.6" stroke="#CFD8E3" strokeWidth="0.48" strokeLinecap="round" />
                                    <line x1="-6.75" y1="23.7" x2="-6.15" y2="24.6" stroke="#B6C2D0" strokeWidth="0.45" strokeLinecap="round" />
                                </g>

                                <g className="robot-wave-shoulder">
                                    <circle cx="6.6" cy="15.6" r="1.25" fill="url(#apsco-titanium)" stroke="#2A3442" strokeWidth="0.36" />
                                    <path
                                        d="M 6.0 15.9 L 6.6 19.7 L 8.1 19.6 L 7.4 15.8 Z"
                                        fill="url(#apsco-brushed-silver)"
                                        stroke="#384454"
                                        strokeWidth="0.34"
                                    />

                                    <g className="robot-wave-elbow">
                                        <circle cx="7.4" cy="19.6" r="0.95" fill="url(#apsco-graphite)" stroke="#7F8E9F" strokeWidth="0.32" />
                                        <path
                                            d="M 6.7 19.7 L 7.0 23.2 L 8.4 23.2 L 8.1 19.7 Z"
                                            fill="url(#apsco-brushed-silver)"
                                            stroke="#384454"
                                            strokeWidth="0.34"
                                        />

                                        <g className="robot-wave-hand">
                                            <rect
                                                x="6.8"
                                                y="23.1"
                                                width="2.1"
                                                height="1.4"
                                                rx="0.35"
                                                fill="url(#apsco-titanium)"
                                                stroke="#2C3745"
                                                strokeWidth="0.3"
                                            />
                                            <line x1="6.75" y1="23.7" x2="6.1" y2="24.65" stroke="#C5D0DC" strokeWidth="0.48" strokeLinecap="round" />
                                            <line x1="7.2" y1="24.5" x2="7.05" y2="25.8" stroke="#DCE5EF" strokeWidth="0.5" strokeLinecap="round" />
                                            <line x1="7.85" y1="24.5" x2="7.85" y2="25.95" stroke="#DCE5EF" strokeWidth="0.5" strokeLinecap="round" />
                                            <line x1="8.5" y1="24.5" x2="8.65" y2="25.75" stroke="#DCE5EF" strokeWidth="0.5" strokeLinecap="round" />
                                        </g>
                                    </g>
                                </g>

                                <g className="prod-robot-head">
                                    <rect x="-6.3" y="9.3" width="1" height="2.3" rx="0.4" fill="url(#apsco-titanium)" />
                                    <rect x="5.3" y="9.3" width="1" height="2.3" rx="0.4" fill="url(#apsco-titanium)" />
                                    <rect
                                        x="-5.5"
                                        y="7.7"
                                        width="11"
                                        height="5.4"
                                        rx="1.65"
                                        fill="url(#apsco-brushed-silver)"
                                        stroke="#364252"
                                        strokeWidth="0.45"
                                    />
                                    <rect x="-4.3" y="8.85" width="8.6" height="3" rx="0.95" fill="#131B25" stroke="#4A596B" strokeWidth="0.32" />

                                    <g className="prod-eyes-shift">
                                        <rect x="-3.0" y="9.85" width="2" height="0.95" rx="0.45" fill="#2E4156" />
                                        <rect x="1.0" y="9.85" width="2" height="0.95" rx="0.45" fill="#2E4156" />

                                        <g className="prod-eyes-lit" filter="url(#apsco-soft-blue)">
                                            <rect x="-3.0" y="9.85" width="2" height="0.95" rx="0.45" fill="#BCE0FD" />
                                            <rect x="1.0" y="9.85" width="2" height="0.95" rx="0.45" fill="#BCE0FD" />
                                        </g>
                                    </g>
                                </g>
                            </g>
                        </g>
                    </g>
                </g>

                <g>
                    <path
                        d="M 0 11.2 H 15 L 19 15.2 V 33.2 H 0 Z"
                        fill="url(#apsco-graphite)"
                        stroke="#58687B"
                        strokeWidth="0.5"
                    />
                    <rect x="3" y="15.6" width="12.5" height="17.2" rx="0.8" fill="#0B1119" stroke="#394758" strokeWidth="0.38" />
                    <circle cx="9.25" cy="13.4" r="0.95" fill="#92BBE1" filter="url(#apsco-soft-blue)" />
                </g>

                <g>
                    <path
                        d={`M ${stageW} 11.2 H ${stageW - 15} L ${stageW - 19} 15.2 V 33.2 H ${stageW} Z`}
                        fill="url(#apsco-graphite)"
                        stroke="#58687B"
                        strokeWidth="0.5"
                    />
                    <rect x={stageW - 15.5} y="15.6" width="12.5" height="17.2" rx="0.8" fill="#0B1119" stroke="#394758" strokeWidth="0.38" />
                    <circle cx={stageW - 9.25} cy="13.4" r="0.95" fill="#92BBE1" filter="url(#apsco-soft-blue)" />
                </g>
            </svg>
        </div>
    )
}
