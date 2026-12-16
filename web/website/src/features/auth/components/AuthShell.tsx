import type { ReactNode } from "react"
import { ArrowUpRight } from "lucide-react"
import { getTranslations } from "next-intl/server"
import LanguageSwitcher from "@/components/Shared/General/LanguageSwitcher"
import HeaderLogo from "@/components/Shared/Layout/HeaderLogo"
import { Link } from "@/i18n/navigation"
import AuthGlobe from "./AuthGlobe"

type AuthShellProps = {
    children: ReactNode,
}

export default async function AuthShell({ children }: AuthShellProps) {
    const t = await getTranslations("auth.shell")

    return (
        <div className="relative isolate flex min-h-dvh w-full flex-col overflow-x-hidden
                        text-primary lg:grid
                        lg:grid-cols-[minmax(30rem,43%)_minmax(0,1fr)]
                        xl:grid-cols-[minmax(34rem,41%)_minmax(0,1fr)]"
        >
            <div aria-hidden="true"
                 className="pointer-events-none overflow-hidden max-lg:fixed
                            max-lg:inset-0 max-lg:z-0 lg:sticky lg:top-0 lg:z-0
                            lg:col-start-2 lg:row-start-1 lg:h-dvh lg:w-full"
            >
                <div className="absolute inset-0 z-0
                                bg-[radial-gradient(56rem_46rem_at_88%_50%,color-mix(in_srgb,var(--accent-shades-20)_50%,transparent),transparent_72%),radial-gradient(38rem_30rem_at_15%_14%,color-mix(in_srgb,var(--bg)_52%,transparent),transparent_70%),linear-gradient(155deg,var(--primary-30)_0%,var(--primary-20)_54%,var(--accent-shades-30)_100%)]
                                rtl:bg-[radial-gradient(56rem_46rem_at_12%_50%,color-mix(in_srgb,var(--accent-shades-20)_50%,transparent),transparent_72%),radial-gradient(38rem_30rem_at_85%_14%,color-mix(in_srgb,var(--bg)_52%,transparent),transparent_70%),linear-gradient(205deg,var(--primary-30)_0%,var(--primary-20)_54%,var(--accent-shades-30)_100%)]"
                />

                <div className="absolute inset-0 z-0 opacity-35
                                bg-[linear-gradient(to_right,color-mix(in_srgb,var(--accent)_9%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_srgb,var(--accent)_9%,transparent)_1px,transparent_1px)]
                                bg-size-[24px_24px]
                                mask-[radial-gradient(ellipse_75%_72%_at_72%_50%,var(--b)_20%,transparent_82%)]
                                rtl:mask-[radial-gradient(ellipse_75%_72%_at_28%_50%,var(--b)_20%,transparent_82%)]"
                />

                <AuthGlobe />

                <div className="pointer-events-none absolute start-8 bottom-7 z-20
                                hidden items-center lg:flex"
                >
                    <div className="inline-flex items-center gap-x-2.5 rounded-sm border
                                    border-primary/25 bg-primary-20/60 px-3.5 py-2
                                    backdrop-blur-md"
                    >
                        <span className="size-2 rounded-full bg-accent shadow-[0_0_10px_var(--accent)]" />
                        <span className="text-xs font-medium tracking-wide text-primary-90">
                            {t("globeBadge")}
                        </span>
                    </div>
                </div>
            </div>

            <div className="relative z-10 flex min-h-dvh flex-col justify-between px-4 py-4
                            sm:px-6 md:px-10 lg:col-start-1 lg:row-start-1 lg:border-e
                            lg:border-primary/25 lg:bg-primary-20/60 lg:px-10 lg:py-7
                            lg:backdrop-blur-2xl xl:px-14"
            >
                <header className="flex items-center justify-between gap-x-3 pb-3
                                   lg:border-b lg:border-primary/10 lg:pb-5"
                >
                    <Link
                        href="/"
                        aria-label={t("homeAriaLabel")}
                        className="inline-flex shrink-0 items-center"
                    >
                        <HeaderLogo className="h-7 w-auto sm:h-8" />
                    </Link>

                    <div className="flex items-center gap-x-2 sm:gap-x-2.5">
                        <LanguageSwitcher placement="bottom" align="end" />

                        <Link
                            href="/"
                            className="inline-flex h-10 items-center gap-x-1.5 rounded-[.2rem] border
                                       border-primary/25 bg-primary-20/60 px-2.5 text-xs
                                       font-semibold text-primary-90 backdrop-blur-md
                                       transition-colors duration-200 hover:border-accent
                                       hover:bg-primary-30/70 hover:text-primary sm:px-3"
                        >
                            <span>{t("backToStore")}</span>
                            <ArrowUpRight aria-hidden="true" className="size-3.5 shrink-0 text-accent rtl:-scale-x-100" />
                        </Link>
                    </div>
                </header>

                <main className="my-auto w-full py-6 max-lg:mx-auto
                                 max-lg:max-w-[30rem] max-lg:rounded-sm max-lg:border
                                 max-lg:border-primary/25 max-lg:bg-primary-20/50
                                 max-lg:p-5 max-lg:shadow-[0_24px_64px_-18px_color-mix(in_srgb,var(--b)_65%,transparent)]
                                 max-lg:backdrop-blur-xl max-lg:backdrop-saturate-150
                                 sm:max-lg:p-7 md:max-lg:max-w-[33rem] lg:mx-auto
                                 lg:max-w-[29.5rem] lg:py-8 xl:max-w-[32rem]"
                >
                    {children}
                </main>

                <footer className="pt-6 text-center text-xs text-primary-80
                                   lg:border-t lg:border-primary/10 lg:pt-5 lg:text-start"
                >
                    {t("copyright")}
                </footer>
            </div>
        </div>
    )
}
