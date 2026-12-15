export default function DialDrawing() {
    return (
        <svg aria-hidden="true"
             viewBox="0 0 400 240"
             fill="none"
             stroke="currentColor"
             className="mx-auto w-full max-w-sm text-accent lg:mx-0"
        >
            <g strokeOpacity=".4" strokeDasharray="5 5">
                <path d="M12 120H388 M200 0V240 M62 25H338 M62 215H338" />
                <circle cx="200" cy="120" r="95" />
            </g>
            <path d="M62 25V215 M57 30L67 20 M57 220L67 210 M243 77L295 25H365" />
            <circle cx="365" cy="25" r="3" className="fill-accent" />
            <g transform="translate(200 120)">
                {Array.from({ length: 60 }, (_, index) => (
                    <path
                        key={index}
                        d={index % 5 === 0 ? "M0 -88V-74" : "M0 -88V-83"}
                        transform={`rotate(${index * 6})`}
                        strokeWidth={index % 5 === 0 ? 2 : 1}
                    />
                ))}
                <circle r="65" className="fill-accent-tints-10/10" />
                <circle r="57" strokeOpacity=".5" />
                <circle r="46" className="fill-primary-20" />
                <path d="M0 -8V8 M-8 0H8" strokeOpacity=".5" />
                <path d="M21 -21L43 -43" strokeWidth="5" strokeLinecap="round" />
            </g>
        </svg>
    )
}
