import { useId } from "react"
import type { ComponentPropsWithRef, ReactNode } from "react"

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

    const inlinePaddingClasses = isForcedLtr
        ? `${icon ? "ltr:ps-11 rtl:pe-11" : "ltr:ps-3.5 rtl:pe-3.5"} ${endSlot ? "ltr:pe-11 rtl:ps-11" : "ltr:pe-3.5 rtl:ps-3.5"} rtl:text-right`
        : `${icon ? "ps-11" : "ps-3.5"} ${endSlot ? "pe-11" : "pe-3.5"}`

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
                           type={type}
                           dir={dir}
                           disabled={disabled}
                           placeholder={resolvedPlaceholder}
                           aria-invalid={isInvalid || undefined}
                           aria-describedby={error || helperText ? messageId : undefined}
                           className={`h-full w-full rounded-sm border text-m text-primary
                                       outline-none transition-all duration-200
                                       placeholder:text-primary-60 disabled:cursor-not-allowed
                                       disabled:opacity-50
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
                       type={type}
                       dir={dir}
                       disabled={disabled}
                       placeholder={resolvedPlaceholder || " "}
                       aria-invalid={isInvalid || undefined}
                       aria-describedby={error || helperText ? messageId : undefined}
                       className={`peer h-full w-full rounded-sm bg-transparent text-m text-primary
                                   outline-none placeholder:text-transparent
                                   placeholder:transition-colors placeholder:duration-200
                                   focus:placeholder:text-primary-60 disabled:cursor-not-allowed
                                   disabled:opacity-50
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
                       className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-m
                                   whitespace-nowrap transition-all duration-200 select-none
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
