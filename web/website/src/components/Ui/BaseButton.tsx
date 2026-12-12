import type { MouseEventHandler, ReactNode } from "react"

type BaseButtonProps = {
    title: string,
    className: string,
    disabled?: boolean,
    icon?: ReactNode,
    iconPosition?: "start" | "end",
    type?: "button" | "submit" | "reset",
    onClick?: MouseEventHandler<HTMLButtonElement>,
    ariaLabel?: string,
}

export default function BaseButton(
    {
        title,
        className,
        disabled,
        icon,
        iconPosition = "end",
        type = "button",
        onClick,
        ariaLabel,
    }: BaseButtonProps
) {
    return (
        <button type={type}
                disabled={disabled}
                onClick={onClick}
                aria-label={ariaLabel}
                className={`rounded-[.2rem] cursor-pointer disabled:cursor-default ${className}`}
        >
            {iconPosition === "start" && icon}
            {title}
            {iconPosition === "end" && icon}
        </button>
    )
}
