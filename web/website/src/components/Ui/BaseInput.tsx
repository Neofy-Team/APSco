"use client"

import { useId } from "react"
import type { ChangeEvent, ComponentPropsWithRef, FocusEvent, HTMLInputTypeAttribute, ReactNode } from "react"

export type BaseInputRule =
    | "auto"
    | "none"
    | "tel"
    | "number"
    | "integer"
    | "decimal"
    | "email"
    | "url"
    | "text"
    | "alpha"
    | "alphanumeric"
    | "password"

type ResolvedInputRule = Exclude<BaseInputRule, "auto">

type BaseInputProps = Omit<ComponentPropsWithRef<"input">, "placeholder"> & {
    label?: string,
    placeholder?: string,
    placeHolder?: string,
    helperText?: string,
    error?: string,
    hasError?: boolean,
    isFilled?: boolean,
    align?: "start" | "center",
    icon?: ReactNode,
    endSlot?: ReactNode,
    containerClassName?: string,
    wrapperClassName?: string,
    inputClassName?: string,
    inputRule?: BaseInputRule,
    allowNegative?: boolean,
    allowDecimal?: boolean,
    trimOnBlur?: boolean,
    sanitizer?: (value: string) => string,
    onValueChange?: (value: string) => void,
}

export function normalizeInputDigits(value: string): string {
    return value
        .replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 1776))
        .replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 1632))
}

function stripControlChars(value: string): string {
    return value.replace(/[\u0000-\u001F\u007F]/g, "")
}

function sanitizeTelValue(value: string): string {
    const normalized = normalizeInputDigits(stripControlChars(value))
    let result = ""
    let hasPlus = false
    let prevSpace = false

    for (const char of normalized) {
        if (char === "+") {
            if (!hasPlus && result.length === 0) {
                result += "+"
                hasPlus = true
                prevSpace = false
            }
            continue
        }

        if (/[0-9()\-]/.test(char)) {
            result += char
            prevSpace = false
            continue
        }

        if (char === " " && result.length > 0 && !prevSpace) {
            result += " "
            prevSpace = true
        }
    }

    return result
}

function sanitizeNumericValue(value: string, allowDecimal: boolean, allowNegative: boolean): string {
    const normalized = normalizeInputDigits(stripControlChars(value))
        .replace(/[٫,]/g, allowDecimal ? "." : "")
    let result = ""
    let hasDecimal = false

    for (const char of normalized) {
        if (char === "-") {
            if (allowNegative && result.length === 0) {
                result += "-"
            }
            continue
        }

        if (char === ".") {
            if (allowDecimal && !hasDecimal) {
                result += result.length === 0 || result === "-" ? "0." : "."
                hasDecimal = true
            }
            continue
        }

        if (/[0-9]/.test(char)) {
            result += char
        }
    }

    return result
}

function sanitizeEmailValue(value: string): string {
    const normalized = normalizeInputDigits(stripControlChars(value)).replace(/\s+/g, "")
    let result = ""
    let hasAt = false

    for (const char of normalized) {
        if (char === "@") {
            if (!hasAt) {
                result += "@"
                hasAt = true
            }
            continue
        }

        if (/[A-Za-z0-9._%+\-]/.test(char)) {
            result += char
        }
    }

    return result
}

function resolveInputRule(
    inputRule: BaseInputRule,
    type: HTMLInputTypeAttribute,
    inputMode?: ComponentPropsWithRef<"input">["inputMode"],
    allowDecimal?: boolean
): ResolvedInputRule {
    if (inputRule !== "auto") return inputRule

    if (type === "tel" || inputMode === "tel") return "tel"
    if (type === "number") return allowDecimal ? "decimal" : "number"
    if (type === "email" || inputMode === "email") return "email"
    if (type === "url" || inputMode === "url") return "url"
    if (type === "password") return "password"
    if (inputMode === "decimal") return "decimal"
    if (inputMode === "numeric") return "integer"

    return "text"
}

function sanitizeValueByRule(
    raw: string,
    rule: ResolvedInputRule,
    allowDecimal: boolean,
    allowNegative: boolean,
    maxLength?: number,
    customSanitizer?: (value: string) => string
): string {
    let next = raw

    switch (rule) {
        case "none":
            break
        case "tel":
            next = sanitizeTelValue(next)
            break
        case "integer":
            next = sanitizeNumericValue(next, false, allowNegative)
            break
        case "decimal":
            next = sanitizeNumericValue(next, true, allowNegative)
            break
        case "number":
            next = sanitizeNumericValue(next, allowDecimal, allowNegative)
            break
        case "email":
            next = sanitizeEmailValue(next)
            break
        case "url":
            next = stripControlChars(next).replace(/\s+/g, "")
            break
        case "alpha":
            next = stripControlChars(next)
                .replace(/[^\p{L}\s\u200C'-]/gu, "")
                .replace(/\s{2,}/g, " ")
            break
        case "alphanumeric":
            next = normalizeInputDigits(stripControlChars(next))
                .replace(/[^\p{L}0-9\s\u200C_-]/gu, "")
            break
        case "password":
            next = stripControlChars(next)
            break
        case "text":
        default:
            next = stripControlChars(next)
            break
    }

    if (customSanitizer) {
        next = customSanitizer(next)
    }

    if (maxLength !== undefined && maxLength >= 0 && next.length > maxLength) {
        next = next.slice(0, maxLength)
    }

    return next
}

function clampNumericBounds(value: string, min?: string | number, max?: string | number): string {
    if (!value || value === "-" || value === ".") return value
    const parsed = Number(value)
    if (!Number.isFinite(parsed)) return value

    let clamped = parsed
    if (min !== undefined && min !== "") {
        const minNum = Number(min)
        if (Number.isFinite(minNum)) clamped = Math.max(clamped, minNum)
    }
    if (max !== undefined && max !== "") {
        const maxNum = Number(max)
        if (Number.isFinite(maxNum)) clamped = Math.min(clamped, maxNum)
    }

    return clamped === parsed ? value : String(clamped)
}

export default function BaseInput(
    {
        id,
        type = "text",
        label,
        placeholder,
        placeHolder,
        helperText,
        error,
        hasError = false,
        isFilled = false,
        align = "start",
        icon,
        endSlot,
        containerClassName = "w-full",
        wrapperClassName = "h-13",
        inputClassName = "",
        inputRule = "auto",
        allowNegative = false,
        allowDecimal = false,
        trimOnBlur = false,
        sanitizer,
        onValueChange,
        onChange,
        onBlur,
        inputMode,
        maxLength,
        min,
        max,
        disabled,
        dir,
        ...rest
    }: BaseInputProps
) {
    const generatedId = useId()
    const inputId = id ?? generatedId
    const messageId = `${inputId}-message`
    const resolvedPlaceholder = placeholder ?? placeHolder
    const isInvalid = Boolean(error) || hasError
    const isForcedLtr = dir === "ltr"

    const resolvedRule = resolveInputRule(inputRule, type, inputMode, allowDecimal)
    const isNumericLike = resolvedRule === "number" || resolvedRule === "integer" || resolvedRule === "decimal"
    const renderedType: HTMLInputTypeAttribute = type === "number" ? "text" : type
    const resolvedInputMode = inputMode ?? (
        resolvedRule === "tel"
            ? "tel"
            : resolvedRule === "decimal" || (resolvedRule === "number" && allowDecimal)
                ? "decimal"
                : isNumericLike
                    ? "numeric"
                    : resolvedRule === "email"
                        ? "email"
                        : resolvedRule === "url"
                            ? "url"
                            : undefined
    )

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        const rawValue = event.target.value
        const sanitized = sanitizeValueByRule(
            rawValue,
            resolvedRule,
            allowDecimal,
            allowNegative,
            maxLength,
            sanitizer
        )

        if (sanitized !== rawValue) {
            event.target.value = sanitized
            event.currentTarget.value = sanitized
        }

        onChange?.(event)
        onValueChange?.(sanitized)
    }

    const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
        let next = event.currentTarget.value

        if (trimOnBlur) {
            next = next.trim()
        }

        if (isNumericLike && (min !== undefined || max !== undefined)) {
            next = clampNumericBounds(next, min, max)
        }

        if (next !== event.currentTarget.value) {
            event.target.value = next
            event.currentTarget.value = next
            onChange?.(event as unknown as ChangeEvent<HTMLInputElement>)
            onValueChange?.(next)
        }

        onBlur?.(event)
    }

    const inlinePaddingClasses = isForcedLtr
        ? `${icon ? "ltr:ps-11 rtl:pe-11" : "ltr:ps-3.5 rtl:pe-3.5"} ${endSlot ? "ltr:pe-11 rtl:ps-11" : "ltr:pe-3.5 rtl:ps-3.5"} rtl:text-right`
        : `${icon ? "ps-11" : "ps-3.5"} ${endSlot ? "pe-11" : "pe-3.5"}`

    const numericSpinHideClasses = type === "number"
        ? "[-moz-appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        : ""

    if (!label) {
        return (
            <div className={containerClassName}>
                <div className={`relative flex items-center ${wrapperClassName}`}>
                    {icon && (
                        <span aria-hidden="true"
                              className={`pointer-events-none absolute start-3.5 flex items-center
                                          transition-colors duration-200
                                          ${isInvalid ? "text-danger" : "text-primary-70"}`}
                        >
                            {icon}
                        </span>
                    )}

                    <input id={inputId}
                           type={renderedType}
                           inputMode={resolvedInputMode}
                           dir={dir}
                           disabled={disabled}
                           maxLength={maxLength}
                           min={min}
                           max={max}
                           placeholder={resolvedPlaceholder}
                           aria-invalid={isInvalid || undefined}
                           aria-describedby={error || helperText ? messageId : undefined}
                           onChange={handleChange}
                           onBlur={handleBlur}
                           className={`h-full w-full rounded-sm border text-m text-primary
                                       outline-none transition-all duration-200
                                       placeholder:text-primary-60 disabled:cursor-not-allowed
                                       disabled:opacity-50 ${numericSpinHideClasses}
                                       ${align === "center" ? "px-1 text-center" : inlinePaddingClasses}
                                       ${isInvalid
                                           ? "border-danger/80 bg-danger/10 focus:border-danger focus:ring-2 focus:ring-danger/25"
                                           : isFilled
                                               ? "border-accent/60 bg-accent/10 hover:border-accent/80 focus:border-accent focus:bg-primary-20/70 focus:ring-2 focus:ring-accent/25"
                                               : "border-primary/25 bg-primary-20/50 hover:border-primary/40 focus:border-accent focus:bg-primary-20/70 focus:ring-2 focus:ring-accent/25"
                                       }
                                       ${inputClassName}`}
                           {...rest}
                    />

                    {endSlot && (
                        <div className="absolute end-3 flex items-center">
                            {endSlot}
                        </div>
                    )}
                </div>

                {(error || helperText) && (
                    <p id={messageId}
                       role={error ? "alert" : undefined}
                       className={`mt-1.5 text-xs ${error ? "text-danger" : "text-primary-70"}`}
                    >
                        {error ?? helperText}
                    </p>
                )}
            </div>
        )
    }

    return (
        <div className={containerClassName}>
            <div className={`isolate relative flex items-center ${wrapperClassName}`}>
                <input id={inputId}
                       type={renderedType}
                       inputMode={resolvedInputMode}
                       dir={dir}
                       disabled={disabled}
                       maxLength={maxLength}
                       min={min}
                       max={max}
                       placeholder={resolvedPlaceholder || " "}
                       aria-invalid={isInvalid || undefined}
                       aria-describedby={error || helperText ? messageId : undefined}
                       onChange={handleChange}
                       onBlur={handleBlur}
                       className={`peer h-full w-full rounded-sm bg-transparent text-m text-primary
                                   outline-none placeholder:text-transparent
                                   placeholder:transition-colors placeholder:duration-200
                                   focus:placeholder:text-primary-60 disabled:cursor-not-allowed
                                   disabled:opacity-50 ${numericSpinHideClasses}
                                   ${inlinePaddingClasses}
                                   ${inputClassName}`}
                       {...rest}
                />

                {icon && (
                    <span aria-hidden="true"
                          className={`pointer-events-none absolute start-3.5 flex items-center
                                      transition-colors duration-200
                                      ${isInvalid
                                          ? "text-danger"
                                          : "text-primary-70 peer-focus:text-accent peer-[:not(:placeholder-shown)]:text-primary-90"
                                      }`}
                    >
                        {icon}
                    </span>
                )}

                <label htmlFor={inputId}
                       className={`pointer-events-none absolute top-1/2 max-w-[calc(100%-3.5rem)]
                                   -translate-y-1/2 truncate text-m whitespace-nowrap
                                   transition-all duration-200 select-none
                                   peer-focus:top-0 peer-focus:start-[15px] peer-focus:text-xs
                                   peer-focus:font-medium
                                   peer-[:not(:placeholder-shown)]:top-0
                                   peer-[:not(:placeholder-shown)]:start-[15px]
                                   peer-[:not(:placeholder-shown)]:text-xs
                                   peer-[:not(:placeholder-shown)]:font-medium
                                   ${icon ? "start-11" : "start-3.5"}
                                   ${isInvalid
                                       ? "text-danger peer-focus:text-danger peer-[:not(:placeholder-shown)]:text-danger"
                                       : "text-primary-70 peer-focus:text-accent peer-[:not(:placeholder-shown)]:text-primary-80"
                                   }`}
                >
                    {label}
                </label>

                <fieldset aria-hidden="true"
                          className={`pointer-events-none absolute inset-x-0 -top-[7px] bottom-0 -z-10
                                      m-0 min-w-0 rounded-sm border bg-primary-20/50 px-2
                                      transition-all duration-200 peer-focus:bg-primary-20/70
                                      ${isInvalid
                                          ? "border-danger/80 peer-focus:border-danger peer-focus:ring-2 peer-focus:ring-danger/25"
                                          : "border-primary/25 peer-hover:border-primary/40 peer-focus:border-accent peer-focus:ring-2 peer-focus:ring-accent/25"
                                      }`}
                >
                    <legend className="h-3.5 max-w-0 overflow-hidden px-0 text-xs leading-3.5
                                       font-medium whitespace-nowrap opacity-0
                                       transition-[max-width,padding] duration-200
                                       peer-focus:max-w-64 peer-focus:px-1.5
                                       peer-[:not(:placeholder-shown)]:max-w-64
                                       peer-[:not(:placeholder-shown)]:px-1.5"
                    >
                        <span>{label}</span>
                    </legend>
                </fieldset>

                {endSlot && (
                    <div className="absolute end-3 flex items-center">
                        {endSlot}
                    </div>
                )}
            </div>

            {(error || helperText) && (
                <p id={messageId}
                   role={error ? "alert" : undefined}
                   className={`mt-1.5 text-xs ${error ? "text-danger" : "text-primary-70"}`}
                >
                    {error ?? helperText}
                </p>
            )}
        </div>
    )
}
