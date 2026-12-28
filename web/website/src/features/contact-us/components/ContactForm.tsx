"use client"

import { useRef, useState } from "react"
import type { FormEvent } from "react"
import { Boxes, Eye, Handshake, Info, Mail, MessageSquare, Pencil, UserRound, X } from "lucide-react"
import { useTranslations } from "next-intl"
import BaseButton from "@/components/Ui/BaseButton"
import BaseInput from "@/components/Ui/BaseInput"

const topics = [
    { id: "products", Icon: Boxes },
    { id: "partnership", Icon: Handshake },
    { id: "other", Icon: MessageSquare },
] as const

type Topic = typeof topics[number]["id"]
type Field = "name" | "email" | "message"

export default function ContactForm() {
    const t = useTranslations("contact")
    const [topic, setTopic] = useState<Topic>("products")
    const [draft, setDraft] = useState({ name: "", email: "", message: "" })
    const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
    const preview = useRef<HTMLDialogElement>(null)
    const email = useRef<HTMLInputElement>(null)

    function update(field: Field, value: string) {
        setDraft(current => ({ ...current, [field]: value }))
        if (errors[field]) setErrors(current => ({ ...current, [field]: undefined }))
    }

    function showPreview(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const invalid: typeof errors = {}

        if (!draft.name.trim()) invalid.name = t("errors.name")
        if (!draft.email.trim() || !email.current?.validity.valid) invalid.email = t("errors.email")
        if (!draft.message.trim()) invalid.message = t("errors.message")
        setErrors(invalid)

        const first = Object.keys(invalid)[0]
        if (first) {
            event.currentTarget.querySelector<HTMLElement>(`#contact-${first}`)?.focus()
            return
        }

        preview.current?.showModal()
    }

    const action = "inline-flex min-h-12 items-center justify-center gap-2 bg-accent px-6 text-s font-bold text-b transition-colors hover:bg-accent-tints-40"

    return (
        <form method="dialog"
              noValidate
              onSubmit={showPreview}
              aria-labelledby="contact-form-title"
              className="flex min-w-0 flex-col justify-center gap-6 px-5 py-7 md:px-10 lg:px-[9%] lg:py-14"
        >
            <h2 id="contact-form-title" className="text-xl font-bold text-w md:text-2xl">
                {t("formTitle")}
            </h2>
            <fieldset className="min-w-0">
                <legend className="mb-3 text-s font-medium text-primary-90">{t("topic")}</legend>
                <div className="grid grid-cols-[1fr_1.35fr_1fr] gap-1.5 md:flex md:gap-2">
                    {topics.map(({ id, Icon }) => (
                        <BaseButton
                            key={id}
                            title={t(`topics.${id}`)}
                            icon={<Icon aria-hidden="true" className="size-4" />}
                            iconPosition="start"
                            ariaPressed={topic === id}
                            onClick={() => setTopic(id)}
                            className="inline-flex min-h-11 min-w-0 flex-col items-center justify-center gap-1 border
                                       border-primary/25 px-1 py-2 text-xs leading-snug font-semibold wrap-anywhere
                                       text-primary-90 transition-colors hover:border-accent aria-pressed:border-accent
                                       aria-pressed:bg-accent/10 aria-pressed:text-accent-tints-30
                                       md:flex-row md:gap-2 md:px-3 md:text-s"
                        />
                    ))}
                </div>
            </fieldset>
            <div className="grid items-start gap-5 md:grid-cols-2">
                <BaseInput
                    id="contact-name"
                    label={t("name")}
                    icon={<UserRound className="size-5" />}
                    autoComplete="name"
                    required
                    value={draft.name}
                    onChange={event => update("name", event.target.value)}
                    error={errors.name}
                />
                <BaseInput
                    id="contact-email"
                    ref={email}
                    type="email"
                    dir="ltr"
                    label={t("email")}
                    icon={<Mail className="size-5" />}
                    autoComplete="email"
                    required
                    value={draft.email}
                    onChange={event => update("email", event.target.value)}
                    error={errors.email}
                />
            </div>
            <div>
                <label htmlFor="contact-message" className="mb-2 block text-s font-medium text-primary-90">
                    {t("message")}
                </label>
                <textarea id="contact-message"
                          rows={5}
                          required
                          data-lenis-prevent
                          value={draft.message}
                          onChange={event => update("message", event.target.value)}
                          placeholder={t(`hints.${topic}`)}
                          aria-invalid={Boolean(errors.message)}
                          aria-describedby={errors.message ? "contact-error" : undefined}
                          className="block min-h-32 w-full resize-y rounded-sm border border-primary/25
                                     bg-primary-20/50 p-3.5 text-m leading-relaxed text-primary outline-none
                                     placeholder:text-primary-70 hover:border-primary/40 focus:border-accent
                                     focus:ring-2 focus:ring-accent/25 aria-invalid:border-danger"
                />
                {errors.message && (
                    <p role="alert" id="contact-error" className="mt-1.5 text-xs text-danger">{errors.message}</p>
                )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="flex items-start gap-2 text-xs leading-relaxed text-primary-90 md:flex-1">
                    <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent" />
                    {t("notice")}
                </p>
                <BaseButton
                    type="submit"
                    title={t("preview")}
                    icon={<Eye aria-hidden="true" className="size-5" />}
                    className={action + " max-md:w-full"}
                />
            </div>
            <dialog ref={preview}
                    aria-labelledby="preview-title"
                    data-lenis-prevent
                    className="m-auto max-h-[85dvh] w-[min(90%,32rem)] rounded-sm border border-primary/20
                               bg-primary-20 p-6 text-primary backdrop:bg-primary-10/80"
            >
                <div className="flex items-center justify-between gap-3">
                    <h2 id="preview-title" className="text-xl font-bold">{t("preview")}</h2>
                    <BaseButton
                        ariaLabel={t("edit")}
                        icon={<X aria-hidden="true" className="size-5" />}
                        onClick={() => preview.current?.close()}
                        className="grid size-10 place-items-center text-primary-90 hover:bg-primary/10"
                    />
                </div>
                <p className="mt-3 text-s text-accent">{t(`topics.${topic}`)}</p>
                <p className="mt-4 font-bold wrap-anywhere"><bdi>{draft.name}</bdi></p>
                <p className="text-s wrap-anywhere text-primary-90"><bdi dir="ltr">{draft.email}</bdi></p>
                <p dir="auto" className="my-5 border-y border-primary/15 py-5 leading-relaxed wrap-anywhere whitespace-pre-wrap">
                    {draft.message}
                </p>
                <p className="mb-4 text-xs text-primary-90">{t("notice")}</p>
                <BaseButton
                    title={t("edit")}
                    icon={<Pencil aria-hidden="true" className="size-4" />}
                    onClick={() => preview.current?.close()}
                    className={action}
                />
            </dialog>
        </form>
    )
}
