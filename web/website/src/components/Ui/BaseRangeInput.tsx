"use client"

type RangeValue = {
    min: number,
    max: number,
}

type BaseRangeInputProps = {
    min: number,
    max: number,
    step?: number,
    value: RangeValue,
    onChange: (value: RangeValue) => void,
    onCommit?: (value: RangeValue) => void,
    formatLabel?: (value: number) => string,
    minAriaLabel: string,
    maxAriaLabel: string,
    className?: string,
}

const THUMB_CLASSES = [
    "pointer-events-none absolute top-1/2 w-full -translate-y-1/2 appearance-none bg-transparent",
    "focus-visible:outline-none",
    "[&::-webkit-slider-thumb]:pointer-events-auto",
    "[&::-webkit-slider-thumb]:size-4",
    "[&::-webkit-slider-thumb]:cursor-pointer",
    "[&::-webkit-slider-thumb]:appearance-none",
    "[&::-webkit-slider-thumb]:rounded-full",
    "[&::-webkit-slider-thumb]:border-2",
    "[&::-webkit-slider-thumb]:border-primary-10",
    "[&::-webkit-slider-thumb]:bg-accent",
    "[&::-webkit-slider-thumb]:shadow-[0_0_0_2px_color-mix(in_srgb,var(--accent)_35%,transparent)]",
    "[&::-webkit-slider-thumb]:transition-transform",
    "[&::-webkit-slider-thumb]:duration-150",
    "[&::-webkit-slider-thumb]:hover:scale-110",
    "focus-visible:[&::-webkit-slider-thumb]:scale-110",
    "focus-visible:[&::-webkit-slider-thumb]:shadow-[0_0_0_4px_color-mix(in_srgb,var(--accent)_45%,transparent)]",
    "[&::-moz-range-thumb]:pointer-events-auto",
    "[&::-moz-range-thumb]:size-4",
    "[&::-moz-range-thumb]:cursor-pointer",
    "[&::-moz-range-thumb]:appearance-none",
    "[&::-moz-range-thumb]:rounded-full",
    "[&::-moz-range-thumb]:border-2",
    "[&::-moz-range-thumb]:border-primary-10",
    "[&::-moz-range-thumb]:bg-accent",
    "[&::-moz-range-thumb]:transition-transform",
    "[&::-moz-range-thumb]:duration-150",
    "[&::-moz-range-thumb]:hover:scale-110",
].join(" ")

export default function BaseRangeInput(
    {
        min,
        max,
        step = 1,
        value,
        onChange,
        onCommit,
        formatLabel = current => String(current),
        minAriaLabel,
        maxAriaLabel,
        className = "",
    }: BaseRangeInputProps
) {
    const span = Math.max(max - min, step)
    const minPercent = Math.min(100, Math.max(0, ((value.min - min) / span) * 100))
    const maxPercent = Math.min(100, Math.max(0, ((value.max - min) / span) * 100))
    const raiseMinThumb = minPercent > 82

    const handleMinChange = (rawNext: number) => {
        const clamped = Math.min(rawNext, value.max - step)
        onChange({ ...value, min: Math.max(min, clamped) })
    }

    const handleMaxChange = (rawNext: number) => {
        const clamped = Math.max(rawNext, value.min + step)
        onChange({ ...value, max: Math.min(max, clamped) })
    }

    const commitCurrent = () => {
        onCommit?.(value)
    }

    return (
        <div dir="ltr" className={`w-full pt-1 ${className}`}>
            <div className="relative h-1.5 rounded-full bg-primary-30">
                <div className="absolute h-1.5 rounded-full bg-accent"
                     style={{
                         left: `${minPercent}%`,
                         right: `${100 - maxPercent}%`,
                     }}
                />

                <input type="range"
                       min={min}
                       max={max}
                       step={step}
                       value={value.min}
                       aria-label={minAriaLabel}
                       onChange={event => handleMinChange(Number(event.target.value))}
                       onPointerUp={commitCurrent}
                       onPointerCancel={commitCurrent}
                       onTouchEnd={commitCurrent}
                       onKeyUp={commitCurrent}
                       className={`${THUMB_CLASSES} ${raiseMinThumb ? "z-20" : "z-10"}`}
                />

                <input type="range"
                       min={min}
                       max={max}
                       step={step}
                       value={value.max}
                       aria-label={maxAriaLabel}
                       onChange={event => handleMaxChange(Number(event.target.value))}
                       onPointerUp={commitCurrent}
                       onPointerCancel={commitCurrent}
                       onTouchEnd={commitCurrent}
                       onKeyUp={commitCurrent}
                       className={`${THUMB_CLASSES} z-10`}
                />
            </div>

            <div className="mt-3 flex items-center justify-between gap-x-2 text-xs font-semibold
                            text-primary-70 tabular-nums"
            >
                <span>{formatLabel(value.min)}</span>
                <span>{formatLabel(value.max)}</span>
            </div>
        </div>
    )
}
