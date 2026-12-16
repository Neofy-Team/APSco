import { useId } from "react"

type HeaderLogoProps = {
    className?: string,
}

export default function HeaderLogo({ className = "h-7 w-auto" }: HeaderLogoProps) {
    const uid = useId().replace(/:/g, "")
    const frameGradId = `apsco-frame-${uid}`
    const markGradId = `apsco-mark-${uid}`
    const orbitGradId = `apsco-orbit-${uid}`

    return (
        <svg aria-hidden="true"
             viewBox="0 0 152 40"
             fill="none"
             className={`select-none ${className}`}
        >
            <defs>
                <linearGradient id={frameGradId} x1="3" y1="3" x2="37" y2="37" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" style={{ stopColor: "var(--accent)", stopOpacity: 0.9 }} />
                    <stop offset="55%" style={{ stopColor: "var(--accent-shades-20)", stopOpacity: 0.55 }} />
                    <stop offset="100%" style={{ stopColor: "var(--accent)", stopOpacity: 0.85 }} />
                </linearGradient>

                <linearGradient id={markGradId} x1="20" y1="8" x2="20" y2="31" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" style={{ stopColor: "var(--accent-tints-10)" }} />
                    <stop offset="58%" style={{ stopColor: "var(--primary)" }} />
                    <stop offset="100%" style={{ stopColor: "var(--accent)" }} />
                </linearGradient>

                <linearGradient id={orbitGradId} x1="5" y1="28" x2="34" y2="10" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" style={{ stopColor: "var(--accent-shades-10)", stopOpacity: 0.35 }} />
                    <stop offset="55%" style={{ stopColor: "var(--accent)" }} />
                    <stop offset="100%" style={{ stopColor: "var(--accent-tints-10)" }} />
                </linearGradient>
            </defs>

            <path
                d="M 9.5 3 H 30.5 L 37 9.5 V 30.5 L 30.5 37 H 9.5 L 3 30.5 V 9.5 Z"
                style={{ fill: "color-mix(in srgb, var(--primary-20) 78%, transparent)" }}
                stroke={`url(#${frameGradId})`}
                strokeWidth="1.35"
            />

            <path
                d="M 9.5 6.2 H 12.5 M 6.2 9.5 V 12.5 M 27.5 33.8 H 30.5 M 33.8 27.5 V 30.5"
                style={{ stroke: "var(--accent)", strokeOpacity: 0.55 }}
                strokeWidth="1"
                strokeLinecap="round"
            />

            <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M 18.2 9.2 H 21.8 L 29.6 30.5 H 25.1 L 23.4 25.6 H 16.6 L 14.9 30.5 H 10.4 Z M 20 14.3 L 17.8 21.8 H 22.2 Z"
                fill={`url(#${markGradId})`}
            />

            <path
                d="M 6.4 26.4 C 11.2 29.2 21.8 25.4 31.2 12.2"
                stroke={`url(#${orbitGradId})`}
                strokeWidth="1.85"
                strokeLinecap="round"
            />

            <circle
                cx="31.4"
                cy="11.8"
                r="3.2"
                style={{ fill: "color-mix(in srgb, var(--accent) 28%, transparent)" }}
            />
            <circle
                cx="31.4"
                cy="11.8"
                r="1.85"
                style={{ fill: "var(--accent-tints-10)" }}
            />

            <g fill={`url(#${markGradId})`}>
                <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M 55.6 10 H 59.6 L 67.2 30 H 62.9 L 61.2 25.3 H 54 L 52.3 30 H 48 Z M 57.6 14.7 L 55.2 21.8 H 60 Z"
                />
                <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M 70.6 10 H 80.5 C 84.8 10 87.5 12.4 87.5 16.3 C 87.5 20.2 84.8 22.6 80.5 22.6 H 74.6 V 30 H 70.6 Z M 74.6 13.5 V 19.1 H 80.1 C 82.2 19.1 83.5 18 83.5 16.3 C 83.5 14.6 82.2 13.5 80.1 13.5 Z"
                />
            </g>

            <path
                d="M 104.8 14.3 C 103.5 12.6 101.4 11.8 98.7 11.8 C 95.3 11.8 93.2 13.2 93.2 15.2 C 93.2 17.3 95.4 18.3 99.1 19.3 C 103.2 20.4 105.4 21.8 105.4 24.5 C 105.4 26.8 102.9 28.2 98.6 28.2 C 95.4 28.2 93 27.2 91.7 25.3"
                stroke={`url(#${markGradId})`}
                strokeWidth="3.6"
                strokeLinecap="round"
            />

            <path
                d="M 122.5 19.3 A 5.4 5.4 0 1 0 122.5 26.7"
                style={{ stroke: "var(--accent)" }}
                strokeWidth="3.1"
                strokeLinecap="round"
            />

            <circle
                cx="133.8"
                cy="23"
                r="5.4"
                style={{ stroke: "var(--accent)" }}
                strokeWidth="3.1"
            />

            <rect
                x="143.8"
                y="26.6"
                width="3.4"
                height="3.4"
                rx="0.85"
                style={{ fill: "var(--accent-tints-20)" }}
            />
        </svg>
    )
}
