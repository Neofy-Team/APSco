"use client"

import { CircleAlert, House, KeyRound, LockKeyhole, LogIn, RefreshCw, SearchX, ServerCrash, Timer, WifiOff, Wrench } from "lucide-react"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { errorKinds, hasSiteLayout, type ErrorKind } from "./kinds"

const icons = {
    "404": SearchX,
    "401": KeyRound,
    "403": LockKeyhole,
    "429": Timer,
    "500": ServerCrash,
    "503": Wrench,
    offline: WifiOff,
    general: CircleAlert,
}

type Props = {
    kind: ErrorKind,
    retry?: () => void,
    dismiss?: () => void,
}

function StatusDial({ kind }: Pick<Props, "kind">) {
    const Icon = icons[kind]
    const hasCode = kind !== "offline" && kind !== "general"

    return (
        <div aria-hidden="true" dir="ltr"
             className="relative mx-auto grid aspect-square w-full max-w-64 place-items-center rounded-full
                        bg-radial from-accent/20 to-transparent to-70% text-accent md:max-w-[28rem]"
        >
            <svg viewBox="0 0 320 320" fill="none" stroke="currentColor" className="absolute inset-0 w-full">
                <circle cx="160" cy="160" r="151" opacity=".22" />
                <circle cx="160" cy="160" r="136" strokeDasharray="1 6.12" strokeWidth="8" opacity=".45" />
                <circle cx="160" cy="160" r="116" opacity=".25" />
                <g className="origin-center motion-safe:animate-[spin_32s_linear_infinite]">
                    <circle cx="160" cy="160" r="151" strokeDasharray="72 402.38" strokeWidth="2" />
                    <circle cx="160" cy="9" r="4" fill="currentColor" />
                    <circle cx="160" cy="311" r="4" fill="currentColor" />
                </g>
            </svg>
            {hasCode && (
                <span className="text-[4rem] leading-none font-black tracking-tighter text-w md:text-[clamp(5rem,9vw,7rem)]">
                    {kind}
                </span>
            )}
            <Icon className={hasCode ? "absolute bottom-[20%] size-[10%]" : "size-1/3"} strokeWidth={1.5} />
        </div>
    )
}

export default function ErrorPage({ kind, retry, dismiss }: Props) {
    const t = useTranslations("common")
    const key = kind === "404" ? "notFound" : `errors.${errorKinds[kind]}` as const
    const action = "inline-flex min-h-12 items-center justify-center gap-2 rounded-sm px-5 text-s font-bold transition-colors"
    const primary = action + " bg-accent text-b hover:bg-accent-tints-40"
    const secondary = action + " border border-primary/30 hover:border-accent hover:text-accent"
    const canRetry = !hasSiteLayout(kind)
    const requiresLogin = kind === "401"
    const ActionIcon = requiresLogin ? LogIn : House

    return (
        <main className={`grid place-items-center px-6 py-12 text-primary ${hasSiteLayout(kind)
            ? "flex-1"
            : "min-h-dvh bg-linear-to-br from-primary-10/85 via-primary-20/70 to-primary-30/50"}`}>
            <div className="grid w-full max-w-6xl items-center gap-8 text-center md:grid-cols-2
                            md:gap-12 md:px-6 md:text-start lg:gap-20">
                <div>
                    <div className="mb-5 flex items-center justify-center gap-3 text-l font-black text-accent md:justify-start">
                        <span className="h-0.5 w-10 rounded-full bg-accent" />
                        <span dir="ltr">{t("siteName")}</span>
                    </div>
                    <h1 className="text-2xl text-balance leading-tight font-extrabold text-w md:text-3xl">
                        {t(`${key}.title`)}
                    </h1>
                    <p className="mt-4 max-w-md text-m leading-relaxed text-primary-100 max-md:mx-auto">
                        {t(`${key}.description`)}
                    </p>
                    <div className="mt-7 flex flex-wrap justify-center gap-3 md:justify-start">
                        {(dismiss || canRetry) && (
                            <button type="button"
                                    className={primary}
                                    onClick={dismiss ?? retry ?? (() => window.location.reload())}
                            >
                                {!dismiss && <RefreshCw aria-hidden="true" size={17} />}
                                {t(dismiss ? "errors.dismiss" : "errors.retry")}
                            </button>
                        )}
                        <Link
                            href={requiresLogin ? "/login/" : "/"}
                            className={dismiss || canRetry ? secondary : primary}
                        >
                            <ActionIcon aria-hidden="true" size={17} />
                            {t(requiresLogin ? "errors.login" : "notFound.backHome")}
                        </Link>
                    </div>
                </div>
                <StatusDial kind={kind} />
            </div>
        </main>
    )
}
