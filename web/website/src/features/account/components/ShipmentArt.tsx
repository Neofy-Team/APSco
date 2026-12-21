import { useId } from "react"

export default function ShipmentArt() {
    const id = useId()
    const fill = (name: string) => `url(#${id}-${name})`

    return (
        <svg
            viewBox="0 0 460 260"
            aria-hidden="true"
            className="pointer-events-none absolute end-0 top-0 h-32 w-32 min-[380px]:w-40
                       md:top-1/2 md:h-full md:w-[49%] md:-translate-y-1/2"
        >
            <defs>
                <pattern id={`${id}-grid`} width="52" height="26" patternUnits="userSpaceOnUse">
                    <path d="M0 0 52 26M52 0 0 26" stroke="var(--accent)" strokeOpacity=".2" strokeWidth=".6" />
                </pattern>
                <radialGradient id={`${id}-halo`}>
                    <stop stopColor="var(--accent)" stopOpacity=".5" />
                    <stop offset="1" stopColor="var(--accent-shades-20)" stopOpacity="0" />
                </radialGradient>
                <linearGradient id={`${id}-front`} x2=".85" y2="1">
                    <stop stopColor="var(--accent-tints-40)" />
                    <stop offset="1" stopColor="var(--accent-shades-10)" />
                </linearGradient>
                <linearGradient id={`${id}-side`} x1="0" y1="0" x2="1" y2=".6">
                    <stop stopColor="var(--accent-shades-20)" />
                    <stop offset="1" stopColor="var(--accent-shades-30)" />
                </linearGradient>
                <linearGradient id={`${id}-top`} x2="1" y2=".3">
                    <stop stopColor="var(--accent-tints-10)" />
                    <stop offset="1" stopColor="var(--accent)" />
                </linearGradient>
                <pattern id={`${id}-barcode`} width="10" height="13" patternUnits="userSpaceOnUse">
                    <path d="M0 0v13m3-13v13m2-13v13m1-13v13m2-13v13" stroke="var(--primary-20)" />
                </pattern>
            </defs>
            <ellipse cx="227" cy="145" rx="230" ry="148" fill={fill("halo")} />
            <path d="M0 0h460v260H0z" fill={fill("grid")} />
            <g fill="none" stroke="var(--accent)" strokeWidth=".8">
                <path d="m51 164 176-88 176 88-176 88z" strokeDasharray="4 5" />
                <path d="m88 164 139-70 139 70-139 70z" />
                <path d="M60 132v-27l28-14M398 128v-23l-26-13M118 56l91-45m37 0 91 45M227 1v25" opacity=".7" />
                <path d="M82 124h83m145 0h82M114 76H67l-18 17H20m312-19h45l17-17h39" strokeDasharray="3 4" />
                <path d="M73 144v40m-6-34 12-6m-12 40 12-6M365 111h46m-4-4v8M88 60h9m-4-4v8M360 202h9m-4-4v8" />
            </g>
            <g fill="var(--accent-tints-20)">
                <circle cx="20" cy="93" r="2.5" />
                <circle cx="433" cy="57" r="2.5" />
                <circle cx="88" cy="164" r="2.5" />
                <circle cx="366" cy="164" r="2.5" />
                <circle cx="227" cy="234" r="2.5" />
            </g>
            <path d="m112 164 115-58 115 58-115 58z" fill="var(--primary-10)" opacity=".55" />
            <g stroke="var(--accent-tints-20)" strokeLinejoin="round" strokeWidth="1.25">
                <path d="m127 74 100-50 100 50-100 50z" fill={fill("top")} />
                <path d="m127 74 100 50v90l-100-50z" fill={fill("side")} />
                <path d="m327 74-100 50v90l100-50z" fill={fill("front")} />
            </g>
            <path d="m167 54 100 50v27l4-5 4 1 4-5 4 1 4-5V94L187 44z" fill="var(--accent-shades-30)" opacity=".9" />
            <path d="m177 49 100 50v21M227 124v90" fill="none" stroke="var(--primary-10)" strokeOpacity=".5" />
            <g transform="matrix(1 .5 0 1 139 103)" fill="var(--accent-tints-20)">
                <rect width="61" height="32" rx="1.5" />
                <path d="M5 5h30v2H5zm0 5h44v1H5z" fill="var(--accent-shades-30)" />
                <path d="M5 15h51v12H5z" fill={fill("barcode")} />
                <path d="M0 53h21m-16-3V37l-4 5m4-5 4 5m7 8V37l-4 5m4-5 4 5" stroke="currentColor" fill="none" strokeWidth="2" />
            </g>
            <g transform="matrix(1 -.5 0 1 240 153)" fill="var(--primary-20)">
                <text x="0" y="15" direction="ltr" fontSize="22" fontWeight="800" lang="en">APSco.</text>
                <path d="M1 22h69v1H1z" />
            </g>
        </svg>
    )
}
