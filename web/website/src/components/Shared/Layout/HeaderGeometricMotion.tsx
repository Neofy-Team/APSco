"use client"

import { useEffect, useRef } from "react"
import { startHeaderMotion } from "@/lib/headerMotion"
import "./HeaderGeometricMotion.css"

export default function HeaderGeometricMotion() {
    const containerRef = useRef<HTMLDivElement>(null)
    const ambientRef = useRef<SVGSVGElement>(null)

    useEffect(() => {
        const container = containerRef.current
        const ambient = ambientRef.current

        if (!container || !ambient) return

        return startHeaderMotion(container, ambient)
    }, [])

    return (
        <div
            ref={containerRef}
            aria-hidden="true"
            className="header-grid pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        >
            <span className="header-grid-glow absolute inset-0" />

            <svg ref={ambientRef} className="header-ambient" />
        </div>
    )
}
