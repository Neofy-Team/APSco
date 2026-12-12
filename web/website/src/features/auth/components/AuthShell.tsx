import type { ReactNode } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import AuthGlobe from "./AuthGlobe"

type AuthShellProps = {
    children: ReactNode,
}

export default function AuthShell({ children }: AuthShellProps) {
    return (
        <div dir="ltr"
             lang="en"
             className="relative isolate flex min-h-dvh w-full flex-col overflow-x-hidden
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
                                bg-[radial-gradient(56rem_46rem_at_88%_50%,color-mix(in_srgb,var(--accent-shades-20)_50%,transparent),transparent_72%),radial-gradient(38rem_30rem_at_15%_14%,color-mix(in_srgb,var(--bg)_52%,transparent),transparent_70%),linear-gradient(155deg,#27394d_0%,#1f3042_54%,#263a50_100%)]"
                />

                <div className="absolute inset-0 z-0 opacity-35
                                bg-[linear-gradient(to_right,color-mix(in_srgb,var(--accent)_9%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_srgb,var(--accent)_9%,transparent)_1px,transparent_1px)]
                                bg-size-[24px_24px]
                                mask-[radial-gradient(ellipse_75%_72%_at_72%_50%,#000_20%,transparent_82%)]"
                />

                <AuthGlobe />

                <div className="pointer-events-none absolute start-8 bottom-7 z-20
                                hidden items-center lg:flex"
                >
                    <div className="inline-flex items-center gap-x-2.5 rounded-sm border
                                    border-primary/18 bg-primary-20/55 px-3.5 py-2
                                    backdrop-blur-md"
                    >
                        <span className="size-2 rounded-full bg-accent shadow-[0_0_10px_var(--accent)]" />
                        <span className="text-xs font-medium tracking-wide text-primary-90">
                            APSco Global Storefront • Direct from the Maker
                        </span>
                    </div>
                </div>
            </div>

            <div className="relative z-10 flex min-h-dvh flex-col justify-between px-4 py-4
                            sm:px-6 md:px-10 lg:col-start-1 lg:row-start-1 lg:border-e
                            lg:border-primary/18 lg:bg-primary-20/58 lg:px-10 lg:py-7
                            lg:backdrop-blur-2xl xl:px-14"
            >
                <header className="flex items-center justify-between gap-x-4 pb-3
                                   lg:border-b lg:border-primary/14 lg:pb-5"
                >
                    <Link href="/"
                          aria-label="APSco Home"
                          className="inline-flex items-center"
                    >
                        <div className="relative h-8 aspect-[1423/422] sm:h-9">
                            <Image
                                src="/images/APSco.png"
                                alt="APSco"
                                width={1536}
                                height={1024}
                                sizes="140px"
                                priority
                                className="absolute max-w-none
                                           drop-shadow-[0_0_1px_color-mix(in_srgb,var(--primary)_90%,transparent)]
                                           drop-shadow-[0_0_10px_color-mix(in_srgb,var(--primary)_42%,transparent)]"
                                style={{
                                    width: "107.94%",
                                    height: "242.65%",
                                    left: "-4.146%",
                                    top: "-69.67%",
                                }}
                            />
                        </div>
                    </Link>

                    <Link href="/"
                          className="inline-flex items-center gap-x-1.5 rounded-sm border
                                     border-primary/20 bg-primary-20/55 px-3 py-1.5 text-xs
                                     font-semibold text-primary-90 backdrop-blur-md
                                     transition-colors duration-200 hover:border-accent/60
                                     hover:bg-primary-30/65 hover:text-primary"
                    >
                        Back to store
                        <ArrowUpRight aria-hidden="true" className="size-3.5 text-accent" />
                    </Link>
                </header>

                <main className="my-auto w-full py-6 max-lg:mx-auto
                                 max-lg:max-w-[30rem] max-lg:rounded-sm max-lg:border
                                 max-lg:border-primary/22 max-lg:bg-primary-20/48
                                 max-lg:p-5 max-lg:shadow-[0_24px_64px_-18px_rgba(10,18,28,0.65)]
                                 max-lg:backdrop-blur-xl max-lg:backdrop-saturate-150
                                 sm:max-lg:p-7 md:max-lg:max-w-[33rem] lg:mx-auto
                                 lg:max-w-[29.5rem] lg:py-8 xl:max-w-[32rem]"
                >
                    {children}
                </main>

                <footer className="pt-6 text-center text-xs text-primary-80
                                   lg:border-t lg:border-primary/14 lg:pt-5 lg:text-start"
                >
                    © APSco. All rights reserved.
                </footer>
            </div>
        </div>
    )
}
