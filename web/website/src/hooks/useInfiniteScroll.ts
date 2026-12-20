"use client"

import { useCallback, useEffect, useRef, useState } from "react"

type UseInfiniteScrollOptions = {
    total: number,
    pageSize: number,
    loadDelayMs?: number,
    rootMargin?: string,
}

export function useInfiniteScroll(
    {
        total,
        pageSize,
        loadDelayMs = 240,
        rootMargin = "320px",
    }: UseInfiniteScrollOptions
) {
    const [visibleCount, setVisibleCount] = useState(() => Math.min(pageSize, total))
    const [loading, setLoading] = useState(false)
    const sentinelRef = useRef<HTMLDivElement | null>(null)
    const loadingRef = useRef(false)
    const timerRef = useRef<number | null>(null)

    const resolvedVisibleCount = Math.min(visibleCount, total)
    const hasMore = resolvedVisibleCount < total

    const loadMore = useCallback(() => {
        if (loadingRef.current || !hasMore) return

        loadingRef.current = true
        setLoading(true)

        timerRef.current = window.setTimeout(() => {
            setVisibleCount(current => Math.min(current + pageSize, total))
            loadingRef.current = false
            setLoading(false)
            timerRef.current = null
        }, loadDelayMs)
    }, [hasMore, loadDelayMs, pageSize, total])

    useEffect(() => {
        return () => {
            if (timerRef.current !== null) {
                window.clearTimeout(timerRef.current)
            }
            loadingRef.current = false
        }
    }, [])

    useEffect(() => {
        const node = sentinelRef.current
        if (!node || !hasMore || loading) return undefined

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry?.isIntersecting) {
                    loadMore()
                }
            },
            { rootMargin }
        )

        observer.observe(node)
        return () => observer.disconnect()
    }, [hasMore, loading, loadMore, rootMargin])

    return {
        visibleCount: resolvedVisibleCount,
        hasMore,
        loading,
        loadMore,
        sentinelRef,
    }
}
