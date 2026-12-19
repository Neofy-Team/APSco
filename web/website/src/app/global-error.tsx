"use client"

import "./globals.css"
import RootError from "@/features/errors/RootError"

export default function GlobalError({ retry }: { retry: () => void }) {
    return <RootError kind="general" retry={retry} />
}
