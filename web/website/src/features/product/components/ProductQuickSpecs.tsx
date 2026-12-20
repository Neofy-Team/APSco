"use client"

import { Award, Cpu, Layers, Scale } from "lucide-react"
import { useTranslations } from "next-intl"
import { useProductDetail } from "../ProductProvider"

export default function ProductQuickSpecs() {
    const { detail, selectedSize } = useProductDetail()
    const { product } = detail
    const t = useTranslations("product.quickSpecs")

    const specs = [
        {
            id: "category",
            label: t("category"),
            value: product.subcategoryTitle,
            icon: <Layers aria-hidden="true" className="size-4 shrink-0 text-accent" />,
        },
        {
            id: "brand",
            label: t("brand"),
            value: product.brandTitle,
            icon: <Award aria-hidden="true" className="size-4 shrink-0 text-accent" />,
        },
        {
            id: "series",
            label: t("series"),
            value: product.typeTitle,
            icon: <Cpu aria-hidden="true" className="size-4 shrink-0 text-accent" />,
        },
        {
            id: "weight",
            label: t("weight"),
            value: `${selectedSize.weightKg} ${t("weightUnit")}`,
            icon: <Scale aria-hidden="true" className="size-4 shrink-0 text-accent" />,
        },
    ]

    return (
        <div aria-label={t("heading")}
             className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2 md:grid-cols-4
                        lg:grid-cols-2 xl:grid-cols-4"
        >
            {specs.map(spec => (
                <div key={spec.id}
                     className="flex min-w-0 flex-col justify-between gap-y-1.5 rounded-sm border
                                border-primary/10 bg-primary-10/60 p-3 transition-colors
                                duration-200 hover:border-primary/25"
                >
                    <div className="flex min-w-0 items-center gap-x-1.5 text-xs font-medium text-primary-70">
                        {spec.icon}
                        <span className="truncate">{spec.label}</span>
                    </div>
                    <p className="line-clamp-2 text-xs leading-snug font-bold text-primary-90
                                  wrap-break-word min-[420px]:text-s"
                    >
                        {spec.value}
                    </p>
                </div>
            ))}
        </div>
    )
}
