"use client"

import { Suspense, useEffect, useRef, useState } from "react"
import type { ChangeEvent, ClipboardEvent, FocusEvent, FormEvent, KeyboardEvent } from "react"
import { useSearchParams } from "next/navigation"
import { ArrowLeft, ArrowRight, CheckCircle2, RotateCw, ShieldCheck } from "lucide-react"
import { useTranslations } from "next-intl"
import BaseButton from "@/components/Ui/BaseButton"
import BaseInput from "@/components/Ui/BaseInput"
import { Link } from "@/i18n/navigation"

const OTP_LENGTH = 6
const RESEND_SECONDS = 90

function extractDigits(value: string) {
    return value
        .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 1776))
        .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 1632))
        .replace(/\D/g, "")
}

function formatTimer(totalSeconds: number) {
    const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0")
    const seconds = String(totalSeconds % 60).padStart(2, "0")
    return `${minutes}:${seconds}`
}

function VerifyOtpContent() {
    const t = useTranslations("auth.verifyOtp")
    const searchParams = useSearchParams()
    const phone = searchParams.get("phone")?.trim() || ""

    const [digits, setDigits] = useState<string[]>(() => Array(OTP_LENGTH).fill(""))
    const [hasIncompleteError, setHasIncompleteError] = useState(false)
    const [verified, setVerified] = useState(false)
    const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS)
    const inputRefs = useRef<(HTMLInputElement | null)[]>([])

    useEffect(() => {
        inputRefs.current[0]?.focus()
    }, [])

    useEffect(() => {
        if (secondsLeft <= 0) return undefined

        const timerId = window.setTimeout(() => {
            setSecondsLeft((current) => Math.max(0, current - 1))
        }, 1000)

        return () => window.clearTimeout(timerId)
    }, [secondsLeft])

    const focusBox = (index: number) => {
        const clamped = Math.max(0, Math.min(OTP_LENGTH - 1, index))
        inputRefs.current[clamped]?.focus()
    }

    const applyDigitSequence = (startIndex: number, sequence: string) => {
        if (!sequence) return

        const next = [...digits]
        let cursor = startIndex

        for (let i = 0; i < sequence.length && cursor < OTP_LENGTH; i++) {
            next[cursor] = sequence[i]
            cursor++
        }

        setDigits(next)
        if (hasIncompleteError) setHasIncompleteError(false)
        if (verified) setVerified(false)

        focusBox(Math.min(OTP_LENGTH - 1, cursor))
    }

    const handleChange = (index: number, event: ChangeEvent<HTMLInputElement>) => {
        const cleaned = extractDigits(event.target.value)

        if (!cleaned) {
            const next = [...digits]
            next[index] = ""
            setDigits(next)
            if (verified) setVerified(false)
            return
        }

        if (cleaned.length > 1) {
            applyDigitSequence(cleaned.length >= OTP_LENGTH ? 0 : index, cleaned)
            return
        }

        const next = [...digits]
        next[index] = cleaned
        setDigits(next)
        if (hasIncompleteError) setHasIncompleteError(false)
        if (verified) setVerified(false)

        if (index < OTP_LENGTH - 1) {
            focusBox(index + 1)
        }
    }

    const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === "Backspace") {
            if (digits[index]) {
                const next = [...digits]
                next[index] = ""
                setDigits(next)
                if (verified) setVerified(false)
                event.preventDefault()
                return
            }

            if (index > 0) {
                const next = [...digits]
                next[index - 1] = ""
                setDigits(next)
                if (verified) setVerified(false)
                focusBox(index - 1)
                event.preventDefault()
            }
            return
        }

        if (event.key === "ArrowLeft" && index > 0) {
            event.preventDefault()
            focusBox(index - 1)
        } else if (event.key === "ArrowRight" && index < OTP_LENGTH - 1) {
            event.preventDefault()
            focusBox(index + 1)
        }
    }

    const handlePaste = (index: number, event: ClipboardEvent<HTMLInputElement>) => {
        const pasted = extractDigits(event.clipboardData.getData("text"))
        if (!pasted) return

        event.preventDefault()
        applyDigitSequence(pasted.length >= OTP_LENGTH ? 0 : index, pasted)
    }

    const handleFocus = (event: FocusEvent<HTMLInputElement>) => {
        event.currentTarget.select()
    }

    const handleResend = () => {
        setDigits(Array(OTP_LENGTH).fill(""))
        setHasIncompleteError(false)
        setVerified(false)
        setSecondsLeft(RESEND_SECONDS)
        focusBox(0)
    }

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        const code = digits.join("")
        if (code.length < OTP_LENGTH) {
            setHasIncompleteError(true)
            const firstEmpty = digits.findIndex((digit) => !digit)
            if (firstEmpty !== -1) focusBox(firstEmpty)
            return
        }

        setHasIncompleteError(false)
        setVerified(true)
    }

    const errorMessage = hasIncompleteError ? t("errorIncomplete") : ""

    return (
        <section aria-labelledby="verify-heading" className="w-full">
            <Link
                href="/login"
                className="mb-5 inline-flex items-center gap-x-1.5 text-xs font-semibold
                           text-primary-80 transition-colors duration-200
                           hover:text-accent"
            >
                <ArrowLeft aria-hidden="true" className="size-3.5 rtl:rotate-180" />
                {t("changePhone")}
            </Link>

            <div>
                <div className="mb-4 inline-flex items-center gap-x-2 rounded-sm border
                                border-accent/25 bg-accent/10 px-2.5 py-1 text-xs
                                font-semibold text-accent"
                >
                    <ShieldCheck aria-hidden="true" className="size-3.5" />
                    {t("badge")}
                </div>
            </div>

            <h1 id="verify-heading"
                className="text-2xl leading-tight font-extrabold tracking-tight text-primary"
            >
                {t("title")}
            </h1>

            <p className="mt-2 text-s leading-relaxed text-primary-80">
                {t.rich("sentTo", {
                    phone: phone || t("phoneFallback"),
                    highlight: chunks => (
                        <span dir={phone ? "ltr" : undefined}
                              className="inline-block font-semibold text-primary"
                        >
                            {chunks}
                        </span>
                    ),
                })}
                {" "}
                <Link
                    href="/login"
                    className="font-semibold text-accent underline underline-offset-4
                               transition-colors hover:text-accent-tints-30"
                >
                    {t("edit")}
                </Link>
            </p>

            <form onSubmit={handleSubmit}
                  noValidate
                  className="mt-7 flex flex-col gap-y-5"
            >
                <div>
                    <div role="group"
                         dir="ltr"
                         aria-label={t("codeGroupAriaLabel")}
                         className="grid grid-cols-6 gap-2 sm:gap-3"
                    >
                        {digits.map((digit, index) => (
                            <BaseInput
                                key={index}
                                ref={(element) => {
                                    inputRefs.current[index] = element
                                }}
                                type="text"
                                inputMode="numeric"
                                autoComplete={index === 0 ? "one-time-code" : "off"}
                                maxLength={OTP_LENGTH}
                                align="center"
                                isFilled={Boolean(digit)}
                                hasError={Boolean(errorMessage)}
                                aria-label={t("digitAriaLabel", { number: index + 1 })}
                                value={digit}
                                onChange={(event) => handleChange(index, event)}
                                onKeyDown={(event) => handleKeyDown(index, event)}
                                onPaste={(event) => handlePaste(index, event)}
                                onFocus={handleFocus}
                                wrapperClassName="h-12 sm:h-14"
                                inputClassName="text-xl font-bold tabular-nums"
                            />
                        ))}
                    </div>

                    {errorMessage && (
                        <p role="alert" className="mt-2 text-xs text-danger">
                            {errorMessage}
                        </p>
                    )}

                    {verified && !errorMessage && (
                        <p role="status"
                           className="mt-2 inline-flex items-center gap-x-1.5 text-xs
                                      font-medium text-success"
                        >
                            <CheckCircle2 aria-hidden="true" className="size-3.5" />
                            {t("verifiedStatus")}
                        </p>
                    )}
                </div>

                <BaseButton
                    type="submit"
                    title={t("submit")}
                    icon={
                        <ArrowRight
                            aria-hidden="true"
                            className="size-4 transition-transform duration-200
                                       group-hover/verify:translate-x-0.5 rtl:rotate-180
                                       rtl:group-hover/verify:-translate-x-0.5 sm:size-4.5"
                        />
                    }
                    className="group/verify flex h-11 w-full items-center justify-center
                               gap-x-2 bg-accent px-5 text-s font-bold text-b
                               shadow-[0_12px_28px_-10px_color-mix(in_srgb,var(--accent)_65%,transparent)]
                               transition-all duration-200 hover:bg-accent-tints-40
                               active:scale-[0.99] sm:h-12"
                />
            </form>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2
                            border-t border-primary/10 pt-5 text-xs text-primary-70"
            >
                <span>{t("didNotReceive")}</span>

                {secondsLeft > 0 ? (
                    <span className="font-semibold text-primary-90 tabular-nums">
                        {t.rich("resendIn", {
                            time: formatTimer(secondsLeft),
                            timer: chunks => (
                                <span dir="ltr" className="inline-block text-accent">{chunks}</span>
                            ),
                        })}
                    </span>
                ) : (
                    <BaseButton
                        type="button"
                        title={t("resendCode")}
                        onClick={handleResend}
                        iconPosition="start"
                        icon={<RotateCw aria-hidden="true" className="size-3.5" />}
                        className="inline-flex items-center gap-x-1.5 font-semibold
                                   text-accent transition-colors
                                   hover:text-accent-tints-30"
                    />
                )}
            </div>
        </section>
    )
}

export default function VerifyOtpPage() {
    return (
        <Suspense fallback={<div className="min-h-80 w-full" />}>
            <VerifyOtpContent />
        </Suspense>
    )
}
