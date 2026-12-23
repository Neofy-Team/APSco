"use client"

import { useTranslations } from "next-intl"
import "./loading.css"

const tile = "M57 -57 C57 -57 57 57 57 57 C57 57 -57 57 -57 57 C-57 57 -57 -57 -57 -57 C-57 -57 57 -57 57 -57 Z"

export default function Loading() {
    const t = useTranslations("common")

    return (
        <div role="status"
             className="grid min-h-dvh place-items-center"
        >
            <span className="sr-only">{t("loading")}</span>
            <svg aria-hidden="true"
                 viewBox="0 0 500 500"
                 className="page-loader size-20 fill-accent-tints-20"
            >
                <path d={tile} transform="translate(157.156 250) rotate(45)" />
                <path d={tile}
                      transform="translate(250 342.86) rotate(315)"
                      className="fill-primary-10"
                />
                <path d={tile} transform="translate(343 250) rotate(225)" />
                <path d={tile}
                      transform="translate(250 156.235) rotate(135)"
                      className="fill-primary-10"
                />
            </svg>
        </div>
    )
}
