import "./HeaderMenuIcon.css"

function buildGearPath(teeth: number, outerRadius: number, rootRadius: number, axleRadius: number, phaseDeg = 0) {
    const step = (Math.PI * 2) / teeth
    const phase = (phaseDeg * Math.PI) / 180
    const points: string[] = []

    for (let index = 0; index < teeth; index++) {
        const base = phase + index * step
        const profile: [number, number][] = [
            [base - step * 0.28, rootRadius],
            [base - step * 0.14, outerRadius],
            [base + step * 0.14, outerRadius],
            [base + step * 0.28, rootRadius],
        ]

        profile.forEach(([angle, radius], pointIndex) => {
            const x = (Math.cos(angle) * radius).toFixed(2)
            const y = (Math.sin(angle) * radius).toFixed(2)
            points.push(`${index === 0 && pointIndex === 0 ? "M" : "L"} ${x} ${y}`)
        })
    }

    const r = axleRadius.toFixed(2)

    return `${points.join(" ")} Z M ${r} 0 A ${r} ${r} 0 1 0 -${r} 0 A ${r} ${r} 0 1 0 ${r} 0 Z`
}

const TOP_GEAR_PATH = buildGearPath(8, 4.3, 2.9, 1.35, 27.2)
const MID_GEAR_PATH = buildGearPath(8, 4.3, 2.9, 1.35, 0)
const BOT_GEAR_PATH = buildGearPath(8, 4.3, 2.9, 1.35, -27.2)

export default function HeaderMenuIcon() {
    return (
        <svg aria-hidden="true"
             viewBox="0 0 36 28"
             className="menu-press h-5.5 w-7 md:h-6 md:w-8 rtl:-scale-x-100"
        >
            <defs>
                <mask id="menu-press-blade-mask">
                    <rect x="-4" y="-4" width="44" height="36" className="fill-w" />
                    <circle cx="18" cy="14" r="2.35" className="menu-press-hub-cutout fill-b" />
                </mask>
            </defs>

            <g className="menu-press-rail">
                <rect x="15" y="6.4" width="18" height="2.2" rx="1.1" fill="currentColor" />
                <rect x="15" y="12.9" width="18" height="2.2" rx="1.1" fill="currentColor" />
                <rect x="15" y="19.4" width="18" height="2.2" rx="1.1" fill="currentColor" />
            </g>

            <rect
                x="9.6"
                y="13.1"
                width="4.2"
                height="1.8"
                rx=".9"
                fill="currentColor"
                className="menu-press-nip"
            />

            <rect
                x="11"
                y="13"
                width="13"
                height="2"
                rx="1"
                fill="currentColor"
                className="menu-press-feed"
            />

            <g mask="url(#menu-press-blade-mask)">
                <g className="menu-press-sheet-slot menu-press-slot-top">
                    <rect
                        x="-9"
                        y="-1.2"
                        width="18"
                        height="2.4"
                        rx="1.15"
                        fill="currentColor"
                        className="menu-press-sheet-1"
                    />
                </g>

                <g className="menu-press-sheet-slot menu-press-slot-mid">
                    <rect
                        x="-9"
                        y="-1.2"
                        width="18"
                        height="2.4"
                        rx="1.15"
                        fill="currentColor"
                        className="menu-press-sheet-2"
                    />
                </g>

                <g className="menu-press-sheet-slot menu-press-slot-bot">
                    <rect
                        x="-9"
                        y="-1.2"
                        width="18"
                        height="2.4"
                        rx="1.15"
                        fill="currentColor"
                        className="menu-press-sheet-3"
                    />
                </g>
            </g>

            <g className="menu-press-spark">
                <line
                    x1="10.8"
                    y1="7.5"
                    x2="25.2"
                    y2="20.5"
                    stroke="currentColor"
                    strokeWidth="1"
                    strokeLinecap="round"
                    strokeDasharray="4 22"
                    className="menu-press-spark-a"
                />
                <line
                    x1="10.8"
                    y1="20.5"
                    x2="25.2"
                    y2="7.5"
                    stroke="currentColor"
                    strokeWidth="1"
                    strokeLinecap="round"
                    strokeDasharray="4 22"
                    className="menu-press-spark-b"
                />
            </g>

            <g className="menu-press-gear-slot menu-press-gear-top">
                <path d={TOP_GEAR_PATH} fill="currentColor" fillRule="evenodd" className="menu-press-spin-cw" />
            </g>

            <g className="menu-press-gear-slot menu-press-gear-mid">
                <path d={MID_GEAR_PATH} fill="currentColor" fillRule="evenodd" className="menu-press-spin-ccw" />
            </g>

            <g className="menu-press-gear-slot menu-press-gear-bot">
                <path d={BOT_GEAR_PATH} fill="currentColor" fillRule="evenodd" className="menu-press-spin-cw" />
            </g>
        </svg>
    )
}
