"use client"

import enLayout from "@/messages/en/layout.json"
import enCategories from "@/messages/en/categories.json"
import faLayout from "@/messages/fa/layout.json"
import faCategories from "@/messages/fa/categories.json"
import deLayout from "@/messages/de/layout.json"
import deCategories from "@/messages/de/categories.json"
import arLayout from "@/messages/ar/layout.json"
import arCategories from "@/messages/ar/categories.json"
import RootError from "./RootError"
import StatusPage from "./StatusPage"

const navigation = {
    en: { layout: enLayout, categories: enCategories },
    fa: { layout: faLayout, categories: faCategories },
    de: { layout: deLayout, categories: deCategories },
    ar: { layout: arLayout, categories: arCategories },
}

export default function RootNotFound() {
    return (
        <RootError kind="404" navigation={navigation}>
            <StatusPage kind="404" />
        </RootError>
    )
}
