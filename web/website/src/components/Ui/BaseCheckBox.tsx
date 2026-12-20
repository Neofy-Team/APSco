"use client"

import type { ReactNode } from "react"
import { Check } from "lucide-react"

type BaseCheckBoxProps = {
    checked: boolean,
    onChange: (checked: boolean) => void,
    label: ReactNode,
    endSlot?: ReactNode,
    disabled?: boolean,
    className?: string,
}

export default function BaseCheckBox(
    {
        checked,
        onChange,
        label,
        endSlot,
        disabled = false,
        className = "",
    }: BaseCheckBoxProps
) {
    return (
        <label className={`group/check relative flex min-w-0 cursor-pointer items-center
                           justify-between gap-x-2.5 rounded-[.2rem] py-1.5 select-none
                           ${disabled ? "cursor-not-allowed opacity-50" : ""}
                           ${className}`}
        >
            <span className="flex min-w-0 items-center gap-x-2.5">
                <span className="relative grid size-4.5 shrink-0 place-items-center">
                    <input type="checkbox"
                           checked={checked}
                           disabled={disabled}
                           onChange={event => onChange(event.target.checked)}
                           className="peer size-4.5 cursor-pointer appearance-none rounded-[.2rem]
                                      border border-primary/25 bg-primary-20/60 transition-colors
                                      duration-200 group-hover/check:border-accent/40
                                      checked:border-accent checked:bg-accent
                                      focus-visible:ring-2 focus-visible:ring-accent/25
                                      focus-visible:outline-none disabled:cursor-not-allowed"
                    />

                    <Check
                        aria-hidden="true"
                        strokeWidth={3}
                        className={`pointer-events-none absolute size-3 text-b transition-opacity
                                    duration-150 ${checked ? "opacity-100" : "opacity-0"}`}
                    />
                </span>

                <span className={`truncate text-s transition-colors duration-150
                                  ${checked
                                      ? "font-bold text-primary"
                                      : "font-medium text-primary-80 group-hover/check:text-primary"
                                  }`}
                >
                    {label}
                </span>
            </span>

            {endSlot && (
                <span className="shrink-0 text-xs font-semibold text-primary-70 tabular-nums">
                    {endSlot}
                </span>
            )}
        </label>
    )
}
