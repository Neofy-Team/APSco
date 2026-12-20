"use client"

import { useState } from "react"
import type { KeyboardEvent, ReactNode } from "react"
import { BookOpen, CheckCircle2, FileText, Info, Package, SlidersHorizontal } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { getLocaleDirection } from "@/i18n/routing"
import { useProductDetail } from "../ProductProvider"

type ProductTabId = "overview" | "specs" | "usage"

const TAB_ORDER: readonly ProductTabId[] = ["overview", "specs", "usage"]

export default function ProductInfoTabs() {
    const { detail, selectedColor, selectedSizeId, selectedSize, activeSku } = useProductDetail()
    const { product, colorLabels } = detail
    const locale = useLocale()
    const isRtl = getLocaleDirection(locale) === "rtl"
    const t = useTranslations("product.tabs")
    const tQuick = useTranslations("product.quickSpecs")
    const tVariants = useTranslations("product.variants")

    const [activeTab, setActiveTab] = useState<ProductTabId>("overview")

    const sizeName = tVariants(`sizes.${selectedSizeId}.name`)
    const sizeDimensions = tVariants(`sizes.${selectedSizeId}.dimensions`)

    const tabs: { id: ProductTabId, label: string, icon: ReactNode }[] = [
        { id: "overview", label: t("overview"), icon: <FileText aria-hidden="true" className="size-4 shrink-0" /> },
        { id: "specs", label: t("specs"), icon: <SlidersHorizontal aria-hidden="true" className="size-4 shrink-0" /> },
        { id: "usage", label: t("usage"), icon: <BookOpen aria-hidden="true" className="size-4 shrink-0" /> },
    ]

    const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
        const nextKey = isRtl ? "ArrowLeft" : "ArrowRight"
        const prevKey = isRtl ? "ArrowRight" : "ArrowLeft"

        if (event.key === nextKey || event.key === "ArrowDown") {
            event.preventDefault()
            const nextIndex = (currentIndex + 1) % TAB_ORDER.length
            setActiveTab(TAB_ORDER[nextIndex])
            document.getElementById(`product-tab-${TAB_ORDER[nextIndex]}`)?.focus()
        } else if (event.key === prevKey || event.key === "ArrowUp") {
            event.preventDefault()
            const prevIndex = (currentIndex - 1 + TAB_ORDER.length) % TAB_ORDER.length
            setActiveTab(TAB_ORDER[prevIndex])
            document.getElementById(`product-tab-${TAB_ORDER[prevIndex]}`)?.focus()
        } else if (event.key === "Home") {
            event.preventDefault()
            setActiveTab(TAB_ORDER[0])
            document.getElementById(`product-tab-${TAB_ORDER[0]}`)?.focus()
        } else if (event.key === "End") {
            event.preventDefault()
            const last = TAB_ORDER[TAB_ORDER.length - 1]
            setActiveTab(last)
            document.getElementById(`product-tab-${last}`)?.focus()
        }
    }

    const highlights = [
        t("overviewContent.highlights.h1"),
        t("overviewContent.highlights.h2"),
        t("overviewContent.highlights.h3"),
        t("overviewContent.highlights.h4"),
    ]

    const inBoxItems = [
        t("overviewContent.inBox.b1", { title: product.subcategoryTitle, size: sizeName }),
        t("overviewContent.inBox.b2"),
        t("overviewContent.inBox.b3"),
        t("overviewContent.inBox.b4"),
    ]

    const specRows = [
        { label: t("specsTable.modelCode"), value: activeSku, ltr: true },
        { label: t("specsTable.brand"), value: product.brandTitle },
        { label: t("specsTable.category"), value: product.categoryTitle },
        { label: t("specsTable.subcategory"), value: product.subcategoryTitle },
        { label: t("specsTable.series"), value: product.typeTitle },
        { label: t("specsTable.selectedColor"), value: colorLabels[selectedColor] },
        { label: t("specsTable.selectedSize"), value: sizeName },
        { label: t("specsTable.dimensions"), value: sizeDimensions },
        { label: t("specsTable.weight"), value: `${selectedSize.weightKg} ${tQuick("weightUnit")}` },
        { label: t("specsTable.housing"), value: t("specsTable.housingValue") },
        { label: t("specsTable.warranty"), value: t("specsTable.warrantyValue") },
        { label: t("specsTable.origin"), value: t("specsTable.originValue") },
    ]

    const usageSteps = [
        { number: "01", title: t("usageContent.steps.s1Title"), body: t("usageContent.steps.s1Body") },
        { number: "02", title: t("usageContent.steps.s2Title"), body: t("usageContent.steps.s2Body", { size: sizeName }) },
        { number: "03", title: t("usageContent.steps.s3Title"), body: t("usageContent.steps.s3Body") },
        { number: "04", title: t("usageContent.steps.s4Title"), body: t("usageContent.steps.s4Body") },
    ]

    return (
        <section aria-label={t("ariaLabel")}
                 className="glass bg-primary-10/60 p-3.5 text-primary min-[420px]:p-4 md:p-6 lg:p-7"
        >
            <div role="tablist"
                 aria-label={t("ariaLabel")}
                 className="grid grid-cols-1 gap-2 border-b border-primary/15 pb-3.5
                            min-[560px]:grid-cols-3 md:flex md:flex-wrap"
            >
                {tabs.map((tab, index) => {
                    const isSelected = activeTab === tab.id

                    return (
                        <button key={tab.id}
                                id={`product-tab-${tab.id}`}
                                type="button"
                                role="tab"
                                aria-selected={isSelected}
                                aria-controls={`product-panel-${tab.id}`}
                                tabIndex={isSelected ? 0 : -1}
                                onClick={() => setActiveTab(tab.id)}
                                onKeyDown={event => handleTabKeyDown(event, index)}
                                className={`inline-flex min-w-0 cursor-pointer items-center justify-start
                                            gap-x-2 rounded-sm border px-3.5 py-2.5 text-start text-xs
                                            font-bold transition-all duration-200 focus-visible:ring-2
                                            focus-visible:ring-accent/25 focus-visible:outline-none
                                            min-[560px]:justify-center md:px-4 md:text-s
                                            ${isSelected
                                                ? "border-accent bg-accent text-b shadow-[0_10px_24px_-10px_color-mix(in_srgb,var(--accent)_65%,transparent)]"
                                                : "border-primary/25 bg-primary-20/50 text-primary-80 hover:border-accent/40 hover:text-primary"
                                            }`}
                        >
                            {tab.icon}
                            <span className="wrap-break-word">{tab.label}</span>
                        </button>
                    )
                })}
            </div>

            <div id="product-panel-overview"
                 role="tabpanel"
                 aria-labelledby="product-tab-overview"
                 hidden={activeTab !== "overview"}
                 className="pt-5 md:pt-6"
            >
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-8">
                    <div className="flex min-w-0 flex-col gap-y-3.5 md:gap-y-4">
                        <h2 className="text-l leading-snug font-extrabold text-primary md:text-xl">
                            {t("overviewContent.leadHeading")}
                        </h2>

                        <p className="text-s leading-loose text-primary-90 md:text-m">
                            {t("overviewContent.paragraph1", {
                                title: product.title,
                                subcategory: product.subcategoryTitle,
                            })}
                        </p>

                        <p className="text-s leading-loose text-primary-80 md:text-m">
                            {t("overviewContent.paragraph2", {
                                type: product.typeTitle,
                            })}
                        </p>

                        <div className="mt-1 flex flex-col gap-y-3">
                            <h3 className="text-m font-bold text-primary">
                                {t("overviewContent.highlightsTitle")}
                            </h3>
                            <ul className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                                {highlights.map(item => (
                                    <li key={item}
                                        className="flex items-start gap-x-2.5 rounded-sm border
                                                   border-primary/10 bg-primary-20/50 p-3 text-s
                                                   leading-relaxed text-primary-90"
                                    >
                                        <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    <div className="flex flex-col gap-y-3.5 self-start rounded-sm border
                                    border-primary/15 bg-primary-20/50 p-3.5 min-[420px]:p-4 md:p-5"
                    >
                        <div className="flex items-center gap-x-2.5">
                            <span aria-hidden="true"
                                  className="grid size-8 shrink-0 place-items-center rounded-sm border
                                             border-accent/25 bg-accent/10 text-accent"
                            >
                                <Package className="size-4" />
                            </span>
                            <h3 className="text-m font-extrabold text-primary">
                                {t("overviewContent.inBoxTitle")}
                            </h3>
                        </div>

                        <ul className="divide-y divide-primary/10">
                            {inBoxItems.map((item, idx) => (
                                <li key={item}
                                    className="flex items-start gap-x-3 py-2.5 text-s text-primary-90
                                               first:pt-0 last:pb-0 md:py-3"
                                >
                                    <span dir="ltr"
                                          className="mt-0.5 shrink-0 font-bold text-accent tabular-nums"
                                    >
                                        0{idx + 1}
                                    </span>
                                    <span className="wrap-break-word">{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>

            <div id="product-panel-specs"
                 role="tabpanel"
                 aria-labelledby="product-tab-specs"
                 hidden={activeTab !== "specs"}
                 className="pt-5 md:pt-6"
            >
                <dl className="grid grid-cols-1 gap-2 md:grid-cols-2 md:gap-2.5">
                    {specRows.map(row => (
                        <div key={row.label}
                             className="flex flex-col justify-between gap-1 rounded-sm border
                                        border-primary/10 bg-primary-20/50 px-3.5 py-3
                                        min-[520px]:flex-row min-[520px]:items-baseline
                                        min-[520px]:gap-4 md:px-4"
                        >
                            <dt className="shrink-0 text-xs font-semibold text-primary-70">
                                {row.label}
                            </dt>
                            <dd dir={row.ltr ? "ltr" : undefined}
                                className="min-w-0 text-s font-bold text-primary-90 wrap-break-word
                                           min-[520px]:text-end"
                            >
                                {row.value}
                            </dd>
                        </div>
                    ))}
                </dl>
            </div>

            <div id="product-panel-usage"
                 role="tabpanel"
                 aria-labelledby="product-tab-usage"
                 hidden={activeTab !== "usage"}
                 className="pt-5 md:pt-6"
            >
                <p className="max-w-3xl text-s leading-relaxed text-primary-80 md:text-m">
                    {t("usageContent.intro")}
                </p>

                <h3 className="mt-4 text-m font-extrabold text-primary md:mt-5">
                    {t("usageContent.stepsTitle")}
                </h3>

                <ol className="mt-3 grid grid-cols-1 gap-2.5 md:mt-3.5 md:grid-cols-2 md:gap-3">
                    {usageSteps.map(step => (
                        <li key={step.number}
                            className="flex items-start gap-x-3 rounded-sm border border-primary/15
                                       bg-primary-20/50 p-3.5 md:gap-x-3.5 md:p-4"
                        >
                            <span dir="ltr"
                                  className="grid size-8.5 shrink-0 place-items-center rounded-sm border
                                             border-accent/25 bg-accent/10 text-xs font-extrabold
                                             text-accent tabular-nums md:size-9 md:text-s"
                            >
                                {step.number}
                            </span>

                            <div className="min-w-0">
                                <h4 className="text-s font-bold text-primary md:text-m">
                                    {step.title}
                                </h4>
                                <p className="mt-1 text-xs leading-relaxed text-primary-80 md:text-s">
                                    {step.body}
                                </p>
                            </div>
                        </li>
                    ))}
                </ol>

                <div className="mt-4 flex items-start gap-x-3 rounded-sm border-s-4 border-accent
                                bg-accent/10 p-3.5 text-s text-primary-90 md:mt-5 md:p-4"
                >
                    <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-accent" />
                    <div className="min-w-0">
                        <p className="font-bold text-primary">
                            {t("usageContent.tipTitle")}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-primary-80 wrap-break-word md:text-s">
                            {t("usageContent.tipBody", { code: activeSku })}
                        </p>
                    </div>
                </div>
            </div>
        </section>
    )
}
