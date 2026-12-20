"use client"

import { useEffect, useId, useRef, useState } from "react"
import type { KeyboardEvent, ReactNode } from "react"
import { Check, ChevronDown } from "lucide-react"

export type DropDownOption<T extends string = string> = {
    value: T,
    label: string,
    shortLabel?: string,
    lang?: string,
    dir?: "ltr" | "rtl",
}

type DropDownProps<T extends string = string> = {
    options: DropDownOption<T>[],
    value: T,
    onChange: (value: T) => void,
    ariaLabel: string,
    menuAriaLabel?: string,
    icon?: ReactNode,
    placement?: "bottom" | "top",
    align?: "start" | "end",
    showFullLabelOnDesktop?: boolean,
    showFullLabel?: boolean,
    disabled?: boolean,
    className?: string,
    triggerClassName?: string,
    menuClassName?: string,
}

export default function DropDown<T extends string = string>(
    {
        options,
        value,
        onChange,
        ariaLabel,
        menuAriaLabel,
        icon,
        placement = "bottom",
        align = "end",
        showFullLabelOnDesktop = false,
        showFullLabel = false,
        disabled = false,
        className = "",
        triggerClassName = "",
        menuClassName = "",
    }: DropDownProps<T>
) {
    const [open, setOpen] = useState(false)
    const listboxId = useId()
    const rootRef = useRef<HTMLDivElement>(null)
    const triggerRef = useRef<HTMLButtonElement>(null)
    const optionRefs = useRef<(HTMLButtonElement | null)[]>([])

    const selectedIndex = Math.max(0, options.findIndex(option => option.value === value))
    const activeOption = options[selectedIndex] ?? options[0]

    useEffect(() => {
        if (!open) return undefined

        const handlePointerDown = (event: PointerEvent) => {
            if (!rootRef.current?.contains(event.target as Node)) {
                setOpen(false)
            }
        }

        const handleEscape = (event: globalThis.KeyboardEvent) => {
            if (event.key === "Escape") {
                setOpen(false)
                triggerRef.current?.focus()
            }
        }

        document.addEventListener("pointerdown", handlePointerDown)
        window.addEventListener("keydown", handleEscape)

        return () => {
            document.removeEventListener("pointerdown", handlePointerDown)
            window.removeEventListener("keydown", handleEscape)
        }
    }, [open])

    const focusOption = (index: number) => {
        if (options.length === 0) return
        const normalized = ((index % options.length) + options.length) % options.length
        optionRefs.current[normalized]?.focus()
    }

    const openAndFocus = (targetIndex: number) => {
        setOpen(true)
        requestAnimationFrame(() => {
            focusOption(targetIndex)
        })
    }

    const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
        if (disabled) return

        if (event.key === "ArrowDown") {
            event.preventDefault()
            openAndFocus(open ? selectedIndex + 1 : selectedIndex)
        } else if (event.key === "ArrowUp") {
            event.preventDefault()
            openAndFocus(open ? selectedIndex - 1 : selectedIndex)
        }
    }

    const handleOptionKeyDown = (index: number, event: KeyboardEvent<HTMLButtonElement>) => {
        if (event.key === "ArrowDown") {
            event.preventDefault()
            focusOption(index + 1)
        } else if (event.key === "ArrowUp") {
            event.preventDefault()
            focusOption(index - 1)
        } else if (event.key === "Home") {
            event.preventDefault()
            focusOption(0)
        } else if (event.key === "End") {
            event.preventDefault()
            focusOption(options.length - 1)
        } else if (event.key === "Tab") {
            setOpen(false)
        }
    }

    const handleSelect = (nextValue: T) => {
        setOpen(false)
        if (nextValue !== value) {
            onChange(nextValue)
        }
    }

    const placementClasses = placement === "top"
        ? "bottom-full mb-2 origin-bottom"
        : "top-full mt-2 origin-top"

    const alignClasses = align === "start" ? "start-0" : "end-0"

    return (
        <div ref={rootRef} className={`relative inline-flex ${className}`}>
            <button ref={triggerRef}
                    type="button"
                    disabled={disabled}
                    aria-label={ariaLabel}
                    aria-haspopup="listbox"
                    aria-expanded={open}
                    aria-controls={listboxId}
                    onClick={() => setOpen(current => !current)}
                    onKeyDown={handleTriggerKeyDown}
                    className={`inline-flex h-8.5 cursor-pointer items-center gap-x-1.5 rounded-[.2rem]
                                border border-primary/25 bg-primary-20/60 px-2 text-xs font-bold
                                text-primary transition-colors duration-200 select-none
                                hover:border-accent hover:bg-primary-30/70
                                focus-visible:border-accent focus-visible:ring-2
                                focus-visible:ring-accent/25 focus-visible:outline-none
                                disabled:cursor-not-allowed disabled:opacity-50
                                md:h-9 md:px-2.5 lg:h-10 lg:gap-x-2 lg:px-3 lg:text-s
                                ${open ? "border-accent bg-primary-30/70" : ""}
                                ${triggerClassName}`}
            >
                {icon && (
                    <span aria-hidden="true" className="flex shrink-0 items-center text-accent">
                        {icon}
                    </span>
                )}

                {activeOption && (
                    showFullLabel ? (
                        <span lang={activeOption.lang}
                              dir={activeOption.dir}
                              className="truncate"
                        >
                            {activeOption.label}
                        </span>
                    ) : showFullLabelOnDesktop ? (
                        <>
                            <span className="tracking-wide uppercase xl:hidden">
                                {activeOption.shortLabel ?? activeOption.label}
                            </span>
                            <span lang={activeOption.lang}
                                  dir={activeOption.dir}
                                  className="hidden xl:inline"
                            >
                                {activeOption.label}
                            </span>
                        </>
                    ) : (
                        <span className="tracking-wide uppercase">
                            {activeOption.shortLabel ?? activeOption.label}
                        </span>
                    )
                )}

                <ChevronDown
                    aria-hidden="true"
                    className={`size-3.5 shrink-0 text-primary-80 transition-transform duration-200
                                ${open ? "rotate-180 text-accent" : ""}`}
                />
            </button>

            <div id={listboxId}
                 role="listbox"
                 aria-label={menuAriaLabel ?? ariaLabel}
                 className={`glass absolute z-50 flex w-44 flex-col gap-y-0.5 bg-primary-10/95
                             p-1.5 transition-[opacity,transform,visibility] duration-200 ease-out
                             motion-reduce:transition-none sm:w-48
                             ${placementClasses} ${alignClasses}
                             ${open
                                 ? "pointer-events-auto visible scale-100 opacity-100"
                                 : "pointer-events-none invisible scale-95 opacity-0"
                             }
                             ${menuClassName}`}
            >
                {options.map((option, index) => {
                    const isSelected = option.value === value

                    return (
                        <button key={option.value}
                                ref={(element) => {
                                    optionRefs.current[index] = element
                                }}
                                type="button"
                                role="option"
                                aria-selected={isSelected}
                                tabIndex={open ? 0 : -1}
                                onClick={() => handleSelect(option.value)}
                                onKeyDown={(event) => handleOptionKeyDown(index, event)}
                                className={`flex min-h-10 w-full cursor-pointer items-center
                                            justify-between gap-x-2.5 rounded-[.2rem] px-3
                                            py-2 text-start text-s transition-colors
                                            duration-150 focus-visible:ring-2
                                            focus-visible:ring-accent/25
                                            focus-visible:outline-none
                                            ${isSelected
                                                ? "bg-accent font-extrabold text-b"
                                                : "font-semibold text-primary-90 hover:bg-accent/10 hover:text-accent"
                                            }`}
                        >
                            <span className="flex min-w-0 items-center gap-x-2.5">
                                {option.shortLabel && (
                                    <span dir="ltr"
                                          className={`inline-flex w-7 shrink-0 items-center
                                                      justify-center rounded-[.2rem] border
                                                      py-0.5 text-xs leading-none font-extrabold
                                                      uppercase
                                                      ${isSelected
                                                          ? "border-primary-10/25 bg-primary-10/10 text-b"
                                                          : "border-primary/25 bg-primary-20/60 text-accent"
                                                      }`}
                                    >
                                        {option.shortLabel}
                                    </span>
                                )}

                                <span lang={option.lang}
                                      dir={option.dir}
                                      className="truncate"
                                >
                                    {option.label}
                                </span>
                            </span>

                            <Check
                                aria-hidden="true"
                                strokeWidth={2.5}
                                className={`size-4 shrink-0 transition-opacity duration-150
                                            ${isSelected ? "opacity-100" : "opacity-0"}`}
                            />
                        </button>
                    )
                })}
            </div>
        </div>
    )
}
