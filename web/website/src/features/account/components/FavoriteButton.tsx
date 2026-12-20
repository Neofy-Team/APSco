"use client"

import { Heart } from "lucide-react"
import { useTranslations } from "next-intl"
import BaseButton from "@/components/Ui/BaseButton"
import type { ProductItem } from "@/features/products/products"
import { toggleFavorite } from "../model"
import { updatePanel, usePanel } from "../store"

export default function FavoriteButton({ product }: { product: ProductItem }) {
    const t = useTranslations("account")
    const saved = usePanel().favorites.includes(product.id)

    return (
        <BaseButton
            ariaLabel={t(saved ? "unlike" : "like", { name: product.title })}
            ariaPressed={saved}
            onClick={() => updatePanel(panel => toggleFavorite(panel, product.id))}
            icon={<Heart aria-hidden="true" className={saved ? "size-5 fill-accent" : "size-5"} />}
            className="absolute end-4 top-4 z-20 grid size-11 place-items-center border border-primary/15
                       bg-primary-10/90 text-accent transition-colors hover:border-accent
                       hover:bg-primary-20 focus-visible:ring-2 focus-visible:ring-accent min-[420px]:end-5
                       min-[420px]:top-5"
        />
    )
}
