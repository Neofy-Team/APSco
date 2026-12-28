export default function PaperPlane() {
    return (
        <svg aria-hidden="true"
             viewBox="0 0 480 250"
             fill="none"
             className="pointer-events-none absolute -end-3 top-0 -z-10 w-40 text-accent opacity-45
                        md:w-64 lg:static lg:my-auto lg:w-full lg:opacity-100 rtl:-scale-x-100"
        >
            <defs>
                <pattern id="contact-grid" width="22" height="22" patternUnits="userSpaceOnUse">
                    <path d="M22 0H0V22" stroke="currentColor" strokeOpacity=".24" />
                </pattern>
                <radialGradient id="contact-fade">
                    <stop stopColor="var(--w)" />
                    <stop offset="1" stopColor="var(--w)" stopOpacity="0" />
                </radialGradient>
                <mask id="contact-grid-mask">
                    <rect width="480" height="250" fill="url(#contact-fade)" />
                </mask>
                <linearGradient id="contact-wing" x1="0" y1="0" x2="1" y2="1">
                    <stop stopColor="var(--accent-tints-10)" />
                    <stop offset="1" stopColor="var(--accent-shades-10)" />
                </linearGradient>
            </defs>
            <rect width="480" height="250" mask="url(#contact-grid-mask)" fill="url(#contact-grid)" />
            <g stroke="currentColor" opacity=".35">
                <circle cx="294" cy="127" r="104" />
                <circle cx="294" cy="127" r="115" strokeDasharray="1 9" strokeWidth="4" />
                <path d="M294 2v22m0 207v17M169 127h25m202 0h24M120 45h16m-8-8v16m261 150h16m-8-8v16" />
            </g>
            <path d="M17 179C70 236 173 229 166 171C160 125 99 154 126 186Q159 223 263 137"
                  stroke="currentColor" strokeWidth="2" strokeDasharray="6 7" strokeLinecap="round"
            />
            <circle cx="17" cy="179" r="5" fill="currentColor" />
            <circle cx="17" cy="179" r="10" stroke="currentColor" opacity=".5" />
            <g strokeLinejoin="round" strokeWidth="1.5">
                <path d="M183 97L404 39L258 130Z" fill="url(#contact-wing)" stroke="var(--accent-tints-20)" />
                <path d="M258 130L404 39L271 190Z" fill="var(--accent-shades-20)" stroke="currentColor" />
                <path d="M271 190L282 142L321 163Z" fill="var(--accent-shades-30)" stroke="currentColor" />
                <path d="M282 142L404 39L355 194Z" fill="url(#contact-wing)" stroke="var(--accent-tints-20)" />
            </g>
        </svg>
    )
}
