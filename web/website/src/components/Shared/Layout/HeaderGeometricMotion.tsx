"use client"

import { useEffect, useRef } from "react"
import type { AnimationEvent, CSSProperties } from "react"
import "./HeaderGeometricMotion.css"

const tracks = [
    { id: 1, col: 3, row: 1, len: 9, axis: "h", kind: "link", duration: "11s", delay: "-2s" },
    { id: 2, col: 22, row: 3, len: 6, axis: "h", kind: "fade", duration: "13s", delay: "-7s" },
    { id: 3, col: 40, row: 0, len: 8, axis: "h", kind: "link", duration: "10s", delay: "-4s" },
    { id: 4, col: 12, row: 4, len: 12, axis: "h", kind: "fade", duration: "15s", delay: "-11s" },
    { id: 5, col: 55, row: 2, len: 7, axis: "h", kind: "link", duration: "12s", delay: "-9s" },
    { id: 6, col: 30, row: 1, len: 2, axis: "v", kind: "link", duration: "9s", delay: "-5s" },
    { id: 7, col: 8, row: 2, len: 5, axis: "h", kind: "link", duration: "14s", delay: "-13s" },
    { id: 8, col: 47, row: 3, len: 3, axis: "v", kind: "fade", duration: "10s", delay: "-1s" },
    { id: 9, col: 62, row: 4, len: 6, axis: "h", kind: "fade", duration: "16s", delay: "-6s" },
    { id: 10, col: 18, row: 0, len: 10, axis: "h", kind: "link", duration: "13s", delay: "-10s" },
    { id: 11, col: 35, row: 4, len: 5, axis: "h", kind: "link", duration: "11s", delay: "-3s" },
    { id: 12, col: 50, row: 1, len: 8, axis: "h", kind: "fade", duration: "15s", delay: "-8s" },
    { id: 13, col: 26, row: 1, len: 3, axis: "v", kind: "link", duration: "12s", delay: "-12s" },
    { id: 14, col: 58, row: 0, len: 4, axis: "h", kind: "link", duration: "9s", delay: "-2s" },
    { id: 15, col: 2, row: 3, len: 6, axis: "h", kind: "fade", duration: "14s", delay: "-5s" },
    { id: 16, col: 43, row: 2, len: 2, axis: "v", kind: "fade", duration: "10s", delay: "-9s" },
]

const sparks = [
    { id: 1, col: 6, row: 1, duration: "7s", delay: "-1s" },
    { id: 2, col: 17, row: 3, duration: "9s", delay: "-4s" },
    { id: 3, col: 29, row: 0, duration: "8s", delay: "-6s" },
    { id: 4, col: 38, row: 4, duration: "10s", delay: "-2s" },
    { id: 5, col: 49, row: 2, duration: "7s", delay: "-5s" },
    { id: 6, col: 57, row: 1, duration: "9s", delay: "-8s" },
    { id: 7, col: 64, row: 3, duration: "8s", delay: "-3s" },
    { id: 8, col: 13, row: 4, duration: "10s", delay: "-7s" },
    { id: 9, col: 33, row: 2, duration: "9s", delay: "-9s" },
    { id: 10, col: 52, row: 0, duration: "7s", delay: "-2s" },
]

function randomInt(min: number, max: number) {
    return min + Math.floor(Math.random() * (max - min + 1))
}

function placeMotion(element: HTMLElement, cols: number, rows: number) {
    if (cols < 1) return

    if (element.dataset.motion === "spark") {
        element.style.setProperty("--col", String(randomInt(0, cols)))
        element.style.setProperty("--row", String(randomInt(0, rows)))
        return
    }

    const horizontal = Math.random() < 0.75
    const len = horizontal ? randomInt(Math.min(4, cols), Math.min(16, cols)) : randomInt(1, Math.min(3, rows))
    const col = horizontal ? randomInt(0, cols - len) : randomInt(0, cols)
    const row = horizontal ? randomInt(0, rows) : randomInt(0, rows - len)

    element.dataset.axis = horizontal ? "h" : "v"
    element.dataset.kind = Math.random() < 0.6 ? "link" : "fade"
    element.style.setProperty("--len", String(len))
    element.style.setProperty("--col", String(col))
    element.style.setProperty("--row", String(row))
}

export default function HeaderGeometricMotion() {
    const containerRef = useRef<HTMLDivElement>(null)
    const colsRef = useRef(0)
    const rowsRef = useRef(0)

    useEffect(() => {
        const container = containerRef.current
        if (!container) return

        const cell = parseFloat(getComputedStyle(container).getPropertyValue("--cell"))
        let windowWidth = window.innerWidth

        const updateCols = () => {
            colsRef.current = Math.floor(container.clientWidth / cell)
            rowsRef.current = Math.floor((container.closest("header")?.clientHeight ?? 0) / cell)
        }

        const placeAll = () => {
            container.querySelectorAll<HTMLElement>("[data-motion]").forEach((element) => {
                placeMotion(element, colsRef.current, rowsRef.current)
            })
        }

        const observer = new ResizeObserver(() => {
            const isFirstMeasure = colsRef.current === 0

            updateCols()
            if (isFirstMeasure) placeAll()
        })

        const handleResize = () => {
            if (window.innerWidth === windowWidth) return

            windowWidth = window.innerWidth
            updateCols()
            placeAll()
        }

        observer.observe(container)
        window.addEventListener("resize", handleResize)

        return () => {
            observer.disconnect()
            window.removeEventListener("resize", handleResize)
        }
    }, [])

    const handleIteration = (event: AnimationEvent<HTMLElement>) => {
        if (event.target !== event.currentTarget) return

        placeMotion(event.currentTarget, colsRef.current, rowsRef.current)
    }

    return (
        <div
            ref={containerRef}
            aria-hidden="true"
            className="header-grid pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        >
            <span className="header-grid-glow absolute inset-0" />

            {tracks.map(({ id, col, row, len, axis, kind, duration, delay }) => (
                <span
                    key={id}
                    data-motion="track"
                    data-axis={axis}
                    data-kind={kind}
                    onAnimationIteration={handleIteration}
                    className={`header-grid-track ${id > 9 ? "max-md:hidden" : ""}`}
                    style={{
                        "--col": col,
                        "--row": row,
                        "--len": len,
                        "--duration": duration,
                        "--delay": delay,
                    } as CSSProperties}
                >
                    <span className="header-grid-line" />
                    <span className="header-grid-node header-grid-node-start" />
                    <span className="header-grid-node header-grid-node-end" />
                </span>
            ))}

            {sparks.map(({ id, col, row, duration, delay }) => (
                <span
                    key={id}
                    data-motion="spark"
                    onAnimationIteration={handleIteration}
                    className={`header-grid-node header-grid-spark ${id > 5 ? "max-md:hidden" : ""}`}
                    style={{
                        "--col": col,
                        "--row": row,
                        "--duration": duration,
                        "--delay": delay,
                    } as CSSProperties}
                />
            ))}
        </div>
    )
}
