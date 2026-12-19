"use client"

import ErrorPage from "@/features/errors/ErrorPage"

export default function LocaleError({ retry }: { retry: () => void }) {
    return <ErrorPage kind="general" retry={retry} />
}
