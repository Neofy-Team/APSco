"use client"

import { useSyncExternalStore } from "react"
import { decodePanel, emptyPanel, type Panel } from "./model"

const key = "apsco-account-preview-v1"
const listeners = new Set<() => void>()
let snapshot: Panel | undefined

function getSnapshot() {
    if (!snapshot) {
        try {
            snapshot = decodePanel(window.sessionStorage.getItem(key))
        } catch {
            snapshot = emptyPanel
        }
    }

    return snapshot
}

function subscribe(listener: () => void) {
    listeners.add(listener)
    return () => { listeners.delete(listener) }
}

export function updatePanel(update: (current: Panel) => Panel) {
    snapshot = update(getSnapshot())
    try {
        window.sessionStorage.setItem(key, JSON.stringify(snapshot))
    } catch {
        void 0
    }
    listeners.forEach(listener => listener())
}

export function usePanel() {
    return useSyncExternalStore(subscribe, getSnapshot, () => emptyPanel)
}
