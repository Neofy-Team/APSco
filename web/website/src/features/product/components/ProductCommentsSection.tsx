"use client"

import { useMemo, useState } from "react"
import type { FormEvent } from "react"
import {
    BadgeCheck,
    CheckCircle2,
    Clock3,
    Mail,
    MessageSquarePlus,
    MessageSquareText,
    Send,
    ShieldCheck,
    Star,
    ThumbsUp,
    User,
} from "lucide-react"
import { useTranslations } from "next-intl"
import SectionHeader from "@/components/Shared/General/SectionHeader"
import BaseButton from "@/components/Ui/BaseButton"
import BaseInput from "@/components/Ui/BaseInput"
import type { ProductComment } from "../product-detail"

type ProductCommentsSectionProps = {
    productId: string,
    baseRating: number,
    initialComments: ProductComment[],
}

type CommentFilter = "all" | "verified" | "withReply"

type FormErrors = {
    name?: string,
    email?: string,
    title?: string,
    body?: string,
    rating?: string,
}

function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean)
    if (parts.length === 0) return "U"
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

function isValidOptionalEmail(value: string): boolean {
    const trimmed = value.trim()
    if (!trimmed) return true
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)
}

export default function ProductCommentsSection(
    {
        productId,
        baseRating,
        initialComments,
    }: ProductCommentsSectionProps
) {
    const t = useTranslations("product.comments")

    const [comments, setComments] = useState<ProductComment[]>(initialComments)
    const [filter, setFilter] = useState<CommentFilter>("all")
    const [helpfulVoted, setHelpfulVoted] = useState<Record<string, boolean>>({})
    const [submittedNotice, setSubmittedNotice] = useState(false)

    const [rating, setRating] = useState(5)
    const [hoveredRating, setHoveredRating] = useState(0)
    const [authorName, setAuthorName] = useState("")
    const [authorEmail, setAuthorEmail] = useState("")
    const [commentTitle, setCommentTitle] = useState("")
    const [commentBody, setCommentBody] = useState("")
    const [errors, setErrors] = useState<FormErrors>({})

    const approvedComments = useMemo(
        () => comments.filter(comment => comment.status === "approved"),
        [comments]
    )

    const averageRating = useMemo(() => {
        if (approvedComments.length === 0) return baseRating
        const sum = approvedComments.reduce((acc, item) => acc + item.rating, 0)
        return Number(((sum + baseRating) / (approvedComments.length + 1)).toFixed(1))
    }, [approvedComments, baseRating])

    const ratingDistribution = useMemo(() => {
        const counts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
        approvedComments.forEach(item => {
            const rounded = Math.min(5, Math.max(1, Math.round(item.rating)))
            counts[rounded] = (counts[rounded] ?? 0) + 1
        })
        const total = Math.max(1, approvedComments.length)
        return [5, 4, 3, 2, 1].map(star => ({
            star,
            count: counts[star] ?? 0,
            percent: Math.round(((counts[star] ?? 0) / total) * 100),
        }))
    }, [approvedComments])

    const visibleComments = useMemo(() => {
        return comments.filter(comment => {
            if (filter === "verified") return comment.verifiedBuyer
            if (filter === "withReply") return Boolean(comment.adminReply)
            return true
        })
    }, [comments, filter])

    const toggleHelpful = (commentId: string) => {
        setHelpfulVoted(prev => {
            const nextState = !prev[commentId]
            setComments(current =>
                current.map(item =>
                    item.id === commentId
                        ? { ...item, helpfulCount: item.helpfulCount + (nextState ? 1 : -1) }
                        : item
                )
            )
            return { ...prev, [commentId]: nextState }
        })
    }

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        const nextErrors: FormErrors = {}
        const cleanName = authorName.trim()
        const cleanEmail = authorEmail.trim()
        const cleanTitle = commentTitle.trim()
        const cleanBody = commentBody.trim()

        if (rating < 1 || rating > 5) nextErrors.rating = t("form.errors.ratingRequired")
        if (cleanName.length < 2) nextErrors.name = t("form.errors.nameRequired")
        if (!isValidOptionalEmail(cleanEmail)) nextErrors.email = t("form.errors.emailInvalid")
        if (cleanTitle.length < 2) nextErrors.title = t("form.errors.titleRequired")
        if (cleanBody.length < 12) nextErrors.body = t("form.errors.bodyRequired")

        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors)
            return
        }

        const newComment: ProductComment = {
            id: `${productId}-pending-${Date.now()}`,
            authorName: cleanName,
            createdAt: t("badges.pendingApproval"),
            rating,
            title: cleanTitle,
            body: cleanBody,
            status: "pending",
            verifiedBuyer: false,
            helpfulCount: 0,
        }

        setComments(prev => [newComment, ...prev])
        setFilter("all")
        setAuthorName("")
        setAuthorEmail("")
        setCommentTitle("")
        setCommentBody("")
        setRating(5)
        setErrors({})
        setSubmittedNotice(true)
    }

    const activeStars = hoveredRating || rating

    return (
        <section id="product-comments"
                 aria-labelledby="product-comments-heading"
                 className="glass scroll-mt-28 bg-primary-10/60 p-3.5 text-primary min-[420px]:p-4
                            md:p-6 lg:p-7"
        >
            <SectionHeader
                headingId="product-comments-heading"
                eyebrow={t("eyebrow")}
                title={t("title")}
                subtitle={t("subtitle")}
                icon={<MessageSquareText className="size-4.5" />}
            />

            <div className="mt-5 grid grid-cols-1 gap-5 md:mt-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]
                            lg:items-start lg:gap-6 xl:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]"
            >
                <div className="flex min-w-0 flex-col gap-y-4 lg:sticky lg:top-28">
                    <div className="rounded-sm border border-primary/15 bg-primary-20/50 p-3.5
                                    min-[420px]:p-4 md:p-5"
                    >
                        <div className="flex flex-col gap-3.5 min-[460px]:flex-row
                                        min-[460px]:items-center min-[460px]:justify-between"
                        >
                            <div>
                                <div className="flex items-baseline gap-x-1.5">
                                    <span dir="ltr"
                                          className="text-3xl leading-none font-extrabold text-primary tabular-nums"
                                    >
                                        {averageRating.toFixed(1)}
                                    </span>
                                    <span className="text-s font-semibold text-primary-70">
                                        {t("summaryOutOf")}
                                    </span>
                                </div>

                                <div aria-hidden="true" className="mt-2 flex items-center gap-x-1">
                                    {[1, 2, 3, 4, 5].map(star => (
                                        <Star
                                            key={star}
                                            className={`size-4
                                                        ${star <= Math.round(averageRating)
                                                            ? "fill-accent text-accent"
                                                            : "text-primary-60"
                                                        }`}
                                        />
                                    ))}
                                </div>

                                <p className="mt-1.5 text-xs font-medium text-primary-70">
                                    {t("totalApproved", { count: approvedComments.length })}
                                </p>
                            </div>

                            <a href="#comment-form"
                               className="inline-flex h-10 items-center justify-center gap-x-1.5
                                          rounded-sm bg-accent px-3.5 text-xs font-extrabold text-b
                                          transition-colors duration-200 hover:bg-accent-tints-40
                                          min-[460px]:shrink-0"
                            >
                                <MessageSquarePlus aria-hidden="true" className="size-4 shrink-0" />
                                <span>{t("writeReviewCta")}</span>
                            </a>
                        </div>

                        <div className="mt-4 flex flex-col gap-y-2 border-t border-primary/10 pt-3.5">
                            {ratingDistribution.map(row => (
                                <div key={row.star} className="flex items-center gap-x-2.5 text-xs">
                                    <span dir="ltr"
                                          className="inline-flex w-8 shrink-0 items-center gap-x-1 font-bold
                                                     text-primary-90 tabular-nums"
                                    >
                                        {row.star}
                                        <Star aria-hidden="true" className="size-3 fill-accent text-accent" />
                                    </span>
                                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-primary-10/70">
                                        <div style={{ width: `${row.percent}%` }}
                                             className="h-full rounded-full bg-accent transition-all duration-300"
                                        />
                                    </div>
                                    <span dir="ltr"
                                          className="w-7 shrink-0 text-end font-semibold text-primary-70 tabular-nums"
                                    >
                                        {row.count}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <form id="comment-form"
                          onSubmit={handleSubmit}
                          noValidate
                          className="flex min-w-0 scroll-mt-28 flex-col gap-y-3.5 rounded-sm border
                                     border-primary/15 bg-primary-20/50 p-3.5 min-[420px]:p-4 md:p-5"
                    >
                        <div>
                            <h3 className="text-m font-extrabold text-primary">
                                {t("form.heading")}
                            </h3>
                            <p className="mt-1 text-xs leading-relaxed text-primary-70">
                                {t("form.subheading")}
                            </p>
                        </div>

                        <div className="flex flex-col gap-y-1.5">
                            <span className="text-xs font-bold text-primary-90">
                                {t("form.ratingLabel")}
                            </span>
                            <div role="radiogroup"
                                 aria-label={t("form.ratingLabel")}
                                 className="flex flex-wrap items-center gap-1.5"
                            >
                                {[1, 2, 3, 4, 5].map(star => {
                                    const filled = star <= activeStars
                                    return (
                                        <button key={star}
                                                type="button"
                                                role="radio"
                                                aria-checked={rating === star}
                                                aria-label={t("form.ratingAria", { stars: star })}
                                                onMouseEnter={() => setHoveredRating(star)}
                                                onMouseLeave={() => setHoveredRating(0)}
                                                onClick={() => {
                                                    setRating(star)
                                                    if (errors.rating) setErrors(prev => ({ ...prev, rating: undefined }))
                                                }}
                                                className="grid size-9 cursor-pointer place-items-center rounded-sm
                                                           border border-primary/15 bg-primary-10/60 transition-colors
                                                           duration-150 hover:border-accent focus-visible:ring-2
                                                           focus-visible:ring-accent/25 focus-visible:outline-none"
                                        >
                                            <Star
                                                aria-hidden="true"
                                                className={`size-4.5 transition-colors
                                                            ${filled ? "fill-accent text-accent" : "text-primary-60"}`}
                                            />
                                        </button>
                                    )
                                })}
                            </div>
                            {errors.rating && (
                                <p role="alert" className="text-xs text-danger">
                                    {errors.rating}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-col gap-y-1.5">
                            <label htmlFor="product-comment-name"
                                   className="text-xs font-bold text-primary-90 wrap-break-word"
                            >
                                {t("form.nameLabel")}
                            </label>
                            <BaseInput
                                id="product-comment-name"
                                name="commentAuthor"
                                type="text"
                                inputRule="alpha"
                                maxLength={60}
                                trimOnBlur
                                placeholder={t("form.namePlaceholder")}
                                value={authorName}
                                onChange={event => {
                                    setAuthorName(event.target.value)
                                    if (errors.name) setErrors(prev => ({ ...prev, name: undefined }))
                                }}
                                error={errors.name}
                                icon={<User aria-hidden="true" className="size-4" />}
                                wrapperClassName="h-11"
                                inputClassName="text-xs! min-[420px]:text-s!"
                            />
                        </div>

                        <div className="flex flex-col gap-y-1.5">
                            <label htmlFor="product-comment-email"
                                   className="text-xs font-bold text-primary-90 wrap-break-word"
                            >
                                {t("form.emailLabel")}
                            </label>
                            <BaseInput
                                id="product-comment-email"
                                name="commentEmail"
                                type="email"
                                dir="ltr"
                                maxLength={100}
                                trimOnBlur
                                placeholder={t("form.emailPlaceholder")}
                                value={authorEmail}
                                onChange={event => {
                                    setAuthorEmail(event.target.value)
                                    if (errors.email) setErrors(prev => ({ ...prev, email: undefined }))
                                }}
                                error={errors.email}
                                icon={<Mail aria-hidden="true" className="size-4" />}
                                wrapperClassName="h-11"
                                inputClassName="text-xs! min-[420px]:text-s!"
                            />
                        </div>

                        <div className="flex flex-col gap-y-1.5">
                            <label htmlFor="product-comment-title"
                                   className="text-xs font-bold text-primary-90 wrap-break-word"
                            >
                                {t("form.titleLabel")}
                            </label>
                            <BaseInput
                                id="product-comment-title"
                                name="commentTitle"
                                type="text"
                                maxLength={90}
                                trimOnBlur
                                placeholder={t("form.titlePlaceholder")}
                                value={commentTitle}
                                onChange={event => {
                                    setCommentTitle(event.target.value)
                                    if (errors.title) setErrors(prev => ({ ...prev, title: undefined }))
                                }}
                                error={errors.title}
                                wrapperClassName="h-11"
                                inputClassName="text-xs! min-[420px]:text-s!"
                            />
                        </div>

                        <div className="flex flex-col gap-y-1.5">
                            <label htmlFor="product-comment-body"
                                   className="text-xs font-bold text-primary-90 wrap-break-word"
                            >
                                {t("form.bodyLabel")}
                            </label>
                            <textarea id="product-comment-body"
                                      name="commentBody"
                                      rows={4}
                                      maxLength={800}
                                      placeholder={t("form.bodyPlaceholder")}
                                      aria-invalid={Boolean(errors.body) || undefined}
                                      value={commentBody}
                                      onChange={event => {
                                          setCommentBody(event.target.value)
                                          if (errors.body) setErrors(prev => ({ ...prev, body: undefined }))
                                      }}
                                      className={`w-full resize-y rounded-sm border p-3 text-xs
                                                  leading-relaxed text-primary outline-none
                                                  transition-all duration-200 placeholder:text-primary-60
                                                  min-[420px]:text-s
                                                  ${errors.body
                                                      ? "border-danger/80 bg-danger/10 focus:border-danger focus:ring-2 focus:ring-danger/25"
                                                      : "border-primary/25 bg-primary-20/50 hover:border-primary/40 focus:border-accent focus:bg-primary-20/70 focus:ring-2 focus:ring-accent/25"
                                                  }`}
                            />
                            {errors.body && (
                                <p role="alert" className="text-xs text-danger">
                                    {errors.body}
                                </p>
                            )}
                        </div>

                        <BaseButton
                            type="submit"
                            title={t("form.submit")}
                            iconPosition="start"
                            icon={<Send aria-hidden="true" className="size-4 shrink-0 rtl:-scale-x-100" />}
                            className="flex h-11 w-full items-center justify-center gap-x-2 bg-accent
                                       px-5 text-xs font-extrabold text-b
                                       shadow-[0_12px_28px_-10px_color-mix(in_srgb,var(--accent)_65%,transparent)]
                                       transition-all duration-200 hover:bg-accent-tints-40 md:text-s"
                        />
                    </form>
                </div>

                <div className="flex min-w-0 flex-col gap-y-3.5 md:gap-y-4">
                    {submittedNotice && (
                        <div role="status"
                             className="flex items-start gap-x-3 rounded-sm border border-success/40
                                        bg-primary-20/70 p-3.5 text-xs text-primary min-[420px]:p-4
                                        md:text-s"
                        >
                            <CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-success" />
                            <p className="leading-relaxed text-primary-90">
                                {t("pendingNotice")}
                            </p>
                        </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2">
                        {(
                            [
                                { id: "all", label: t("filters.all", { count: comments.length }) },
                                { id: "verified", label: t("filters.verified") },
                                { id: "withReply", label: t("filters.withReply") },
                            ] as const
                        ).map(option => {
                            const active = filter === option.id
                            return (
                                <button key={option.id}
                                        type="button"
                                        aria-pressed={active}
                                        onClick={() => setFilter(option.id)}
                                        className={`cursor-pointer rounded-sm border px-3 py-1.5 text-xs
                                                    font-bold transition-colors duration-200
                                                    focus-visible:ring-2 focus-visible:ring-accent/25
                                                    focus-visible:outline-none md:px-3.5
                                                    ${active
                                                        ? "border-accent bg-accent/10 text-accent"
                                                        : "border-primary/25 bg-primary-20/50 text-primary-80 hover:border-primary/40 hover:text-primary"
                                                    }`}
                                >
                                    {option.label}
                                </button>
                            )
                        })}
                    </div>

                    {visibleComments.length === 0 ? (
                        <div className="rounded-sm border border-primary/15 bg-primary-20/50 p-6
                                        text-center md:p-8"
                        >
                            <p className="text-s font-semibold text-primary-80">
                                {t("emptyFiltered")}
                            </p>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-y-3 md:gap-y-3.5">
                            {visibleComments.map(comment => {
                                const isPending = comment.status === "pending"
                                const hasVoted = Boolean(helpfulVoted[comment.id])

                                return (
                                    <article key={comment.id}
                                             className={`min-w-0 rounded-sm border p-3.5 min-[420px]:p-4
                                                         md:p-5
                                                         ${isPending
                                                             ? "border-accent/40 bg-accent/10"
                                                             : "border-primary/15 bg-primary-20/50"
                                                         }`}
                                    >
                                        <div className="flex flex-col gap-2.5 min-[460px]:flex-row
                                                        min-[460px]:items-start min-[460px]:justify-between"
                                        >
                                            <div className="flex min-w-0 items-start gap-x-3">
                                                <span aria-hidden="true"
                                                      className="grid size-9 shrink-0 place-items-center
                                                                 rounded-full border border-accent/25
                                                                 bg-primary-10/70 text-xs font-extrabold
                                                                 text-accent md:size-10"
                                                >
                                                    {getInitials(comment.authorName)}
                                                </span>

                                                <div className="min-w-0">
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        <p className="text-s font-extrabold text-primary wrap-break-word">
                                                            {comment.authorName}
                                                        </p>

                                                        {comment.verifiedBuyer && (
                                                            <span className="inline-flex items-center gap-x-1 rounded-xs
                                                                             border border-success/40 bg-primary-10/70
                                                                             px-2 py-0.5 text-xs font-semibold text-success"
                                                            >
                                                                <BadgeCheck aria-hidden="true" className="size-3.5 shrink-0" />
                                                                <span>{t("badges.verifiedBuyer")}</span>
                                                            </span>
                                                        )}

                                                        {isPending && (
                                                            <span className="inline-flex items-center gap-x-1 rounded-xs
                                                                             border border-accent/40 bg-primary-10/95
                                                                             px-2 py-0.5 text-xs font-bold text-accent"
                                                            >
                                                                <Clock3 aria-hidden="true" className="size-3.5 shrink-0" />
                                                                <span>{t("badges.pendingApproval")}</span>
                                                            </span>
                                                        )}
                                                    </div>

                                                    <p className="mt-0.5 text-xs text-primary-70">
                                                        {comment.createdAt}
                                                    </p>
                                                </div>
                                            </div>

                                            <div aria-hidden="true" className="flex shrink-0 items-center gap-x-0.5">
                                                {[1, 2, 3, 4, 5].map(star => (
                                                    <Star
                                                        key={star}
                                                        className={`size-3.5
                                                                    ${star <= comment.rating
                                                                        ? "fill-accent text-accent"
                                                                        : "text-primary-60"
                                                                    }`}
                                                    />
                                                ))}
                                            </div>
                                        </div>

                                        <h4 className="mt-3 text-s font-bold text-primary wrap-break-word md:mt-3.5 md:text-m">
                                            {comment.title}
                                        </h4>

                                        <p className="mt-1.5 text-xs leading-relaxed text-primary-90
                                                      wrap-break-word min-[420px]:text-s"
                                        >
                                            {comment.body}
                                        </p>

                                        {comment.adminReply && (
                                            <div className="mt-3.5 rounded-sm border border-accent/25 border-s-3
                                                            border-s-accent bg-primary-10/70 p-3 md:mt-4 md:p-4"
                                            >
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        <span className="inline-flex items-center gap-x-1.5 text-xs
                                                                         font-extrabold text-accent"
                                                        >
                                                            <ShieldCheck aria-hidden="true" className="size-4 shrink-0" />
                                                            <span>{comment.adminReply.authorName}</span>
                                                        </span>
                                                        <span className="rounded-xs bg-accent/10 px-2 py-0.5 text-xs
                                                                         font-bold text-accent"
                                                        >
                                                            {t("badges.adminReply")}
                                                        </span>
                                                    </div>
                                                    <span className="text-xs text-primary-70">
                                                        {comment.adminReply.repliedAt}
                                                    </span>
                                                </div>

                                                <p className="mt-2 text-xs leading-relaxed text-primary-90
                                                              wrap-break-word min-[420px]:text-s"
                                                >
                                                    {comment.adminReply.body}
                                                </p>
                                            </div>
                                        )}

                                        {!isPending && (
                                            <div className="mt-3 flex items-center justify-end border-t
                                                            border-primary/10 pt-2.5 md:mt-3.5 md:pt-3"
                                            >
                                                <button type="button"
                                                        aria-pressed={hasVoted}
                                                        aria-label={t("helpfulAria", { author: comment.authorName })}
                                                        onClick={() => toggleHelpful(comment.id)}
                                                        className={`inline-flex cursor-pointer items-center gap-x-1.5
                                                                    rounded-sm border px-3 py-1 text-xs font-bold
                                                                    transition-colors duration-200
                                                                    focus-visible:ring-2 focus-visible:ring-accent/25
                                                                    focus-visible:outline-none
                                                                    ${hasVoted
                                                                        ? "border-accent bg-accent/10 text-accent"
                                                                        : "border-primary/25 bg-primary-10/60 text-primary-80 hover:border-accent hover:text-accent"
                                                                    }`}
                                                >
                                                    <ThumbsUp aria-hidden="true" className="size-3.5 shrink-0" />
                                                    <span>{t("helpful", { count: comment.helpfulCount })}</span>
                                                </button>
                                            </div>
                                        )}
                                    </article>
                                )
                            })}
                        </div>
                    )}
                </div>
            </div>
        </section>
    )
}
