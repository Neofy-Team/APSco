"use client"

import { useEffect, useState } from "react"
import type { ReactNode, WheelEvent } from "react"
import { useLenis } from "lenis/react"
import { Check, ChevronDown, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react"
import { useTranslations } from "next-intl"
import { PRODUCT_COLOR_SWATCH_CLASSES } from "@/components/Shared/General/ProductBox"
import BaseButton from "@/components/Ui/BaseButton"
import BaseCheckBox from "@/components/Ui/BaseCheckBox"
import BaseInput from "@/components/Ui/BaseInput"
import BaseRangeInput from "@/components/Ui/BaseRangeInput"
import type { AppLocale } from "@/i18n/routing"
import type { MenuCategory } from "@/lib/menuCategories"
import {
    amountsFromSliderRange,
    extractNumericDigits,
    formatLocalizedNumber,
    formatSliderBoundLabel,
    getLocalePriceConfig,
    sliderRangeFromAmounts,
    withManualMaxAmount,
    withManualMinAmount,
    type PriceRange,
} from "../price-range"
import type {
    ProductBrandId,
    ProductColorId,
    ProductFilters,
    ProductTypeId,
    ProductsCatalogMeta,
} from "../products"
import "./ProductFiltersSidebar.css"

type FacetCounts = {
    brands: Record<ProductBrandId, number>,
    types: Record<ProductTypeId, number>,
    colors: Record<ProductColorId, number>,
}

type FilterPanelContentProps = {
    filters: ProductFilters,
    categories: MenuCategory[],
    catalogMeta: ProductsCatalogMeta,
    facetCounts: FacetCounts,
    activeCount: number,
    locale: AppLocale,
    onChange: (next: ProductFilters) => void,
    onClear: () => void,
}

type FilterSectionKey = "subcategory" | "price" | "brand" | "type" | "color" | "availability"

function createDefaultOpenSections(hasCategory: boolean): Record<FilterSectionKey, boolean> {
    return {
        subcategory: hasCategory,
        price: !hasCategory,
        brand: false,
        type: false,
        color: false,
        availability: false,
    }
}

function handleNestedWheel(event: WheelEvent<HTMLDivElement>) {
    const element = event.currentTarget
    if (element.scrollHeight <= element.clientHeight + 1) return

    const canScrollDown = event.deltaY > 0 && element.scrollTop + element.clientHeight < element.scrollHeight - 1
    const canScrollUp = event.deltaY < 0 && element.scrollTop > 0

    if (canScrollDown || canScrollUp) {
        event.stopPropagation()
    }
}

type CollapsibleFilterSectionProps = {
    title: string,
    isOpen: boolean,
    onToggle: () => void,
    badge?: ReactNode,
    children: ReactNode,
}

function CollapsibleFilterSection(
    {
        title,
        isOpen,
        onToggle,
        badge,
        children,
    }: CollapsibleFilterSectionProps
) {
    return (
        <div className="border-b border-primary/10 py-3.5 last:border-b-0 last:pb-1">
            <button type="button"
                    aria-expanded={isOpen}
                    onClick={onToggle}
                    className="flex w-full cursor-pointer items-center justify-between gap-x-2
                               rounded-[.2rem] py-0.5 text-start text-s font-bold text-primary
                               transition-colors duration-150 hover:text-accent
                               focus-visible:ring-2 focus-visible:ring-accent/25
                               focus-visible:outline-none"
            >
                <span className="flex min-w-0 items-center gap-x-2">
                    <span className="truncate">{title}</span>
                    {badge}
                </span>

                <ChevronDown
                    aria-hidden="true"
                    className={`size-4 shrink-0 text-primary-70 transition-transform duration-200
                                ${isOpen ? "rotate-180 text-accent" : ""}`}
                />
            </button>

            <div className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out
                             motion-reduce:transition-none
                             ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
            >
                <div className="min-h-0 overflow-hidden">
                    <div className="pt-3">
                        {children}
                    </div>
                </div>
            </div>
        </div>
    )
}

type PriceRangeSectionBodyProps = {
    minPrice?: number,
    maxPrice?: number,
    locale: AppLocale,
    currencyUnit: string,
    onCommitPrices: (minPrice: number | undefined, maxPrice: number | undefined) => void,
}

function PriceRangeSectionBody(
    {
        minPrice,
        maxPrice,
        locale,
        currencyUnit,
        onCommitPrices,
    }: PriceRangeSectionBodyProps
) {
    const tPrice = useTranslations("products.filters.price")
    const config = getLocalePriceConfig(locale)

    const [range, setRange] = useState<PriceRange>(() =>
        sliderRangeFromAmounts(minPrice, maxPrice, locale)
    )

    const minAmount = Math.round(range.min * config.unitScale)
    const maxAmount = Math.round(range.max * config.unitScale)

    const commitSliderRange = (targetRange: PriceRange) => {
        const next = amountsFromSliderRange(targetRange, locale)
        if (next.minPrice === minPrice && next.maxPrice === maxPrice) return
        onCommitPrices(next.minPrice, next.maxPrice)
    }

    const handleMinInputChange = (raw: string) => {
        const digits = extractNumericDigits(raw)
        const parsed = digits ? Number(digits) : 0
        setRange(current => withManualMinAmount(current, parsed, locale))
    }

    const handleMaxInputChange = (raw: string) => {
        const digits = extractNumericDigits(raw)
        const parsed = digits ? Number(digits) : config.maxAmount
        setRange(current => withManualMaxAmount(current, parsed, locale))
    }

    return (
        <div className="flex flex-col gap-y-3.5 px-0.5">
            <BaseRangeInput
                min={config.sliderMin}
                max={config.sliderMax}
                step={config.sliderStep}
                value={range}
                onChange={setRange}
                onCommit={commitSliderRange}
                minAriaLabel={tPrice("minThumbAria")}
                maxAriaLabel={tPrice("maxThumbAria")}
                formatLabel={val =>
                    formatSliderBoundLabel(val, locale, currencyUnit, tPrice("millionUnit"))
                }
            />

            <div className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                <div className="flex flex-col gap-y-1">
                    <span className="text-xs font-semibold text-primary-70">
                        {tPrice("from")}
                    </span>
                    <BaseInput
                        type="text"
                        inputMode="numeric"
                        dir="ltr"
                        aria-label={tPrice("minAria")}
                        value={formatLocalizedNumber(minAmount, locale)}
                        onChange={event => handleMinInputChange(event.target.value)}
                        onBlur={() => commitSliderRange(range)}
                        onKeyDown={event => {
                            if (event.key === "Enter") {
                                commitSliderRange(range)
                            }
                        }}
                        endSlot={
                            <span className="text-xs font-bold text-primary-70">
                                {currencyUnit}
                            </span>
                        }
                        wrapperClassName="h-9.5"
                        inputClassName="text-xs! font-bold tabular-nums"
                    />
                </div>

                <div className="flex flex-col gap-y-1">
                    <span className="text-xs font-semibold text-primary-70">
                        {tPrice("to")}
                    </span>
                    <BaseInput
                        type="text"
                        inputMode="numeric"
                        dir="ltr"
                        aria-label={tPrice("maxAria")}
                        value={formatLocalizedNumber(maxAmount, locale)}
                        onChange={event => handleMaxInputChange(event.target.value)}
                        onBlur={() => commitSliderRange(range)}
                        onKeyDown={event => {
                            if (event.key === "Enter") {
                                commitSliderRange(range)
                            }
                        }}
                        endSlot={
                            <span className="text-xs font-bold text-primary-70">
                                {currencyUnit}
                            </span>
                        }
                        wrapperClassName="h-9.5"
                        inputClassName="text-xs! font-bold tabular-nums"
                    />
                </div>
            </div>
        </div>
    )
}

type SearchFieldBodyProps = {
    search?: string,
    onCommitSearch: (nextSearch: string | undefined) => void,
}

function SearchFieldBody({ search, onCommitSearch }: SearchFieldBodyProps) {
    const tFilters = useTranslations("products.filters")
    const [draft, setDraft] = useState(search ?? "")

    useEffect(() => {
        const trimmed = draft.trim()
        const normalizedCurrent = search ?? ""
        if (trimmed === normalizedCurrent) return undefined

        const timerId = window.setTimeout(() => {
            onCommitSearch(trimmed || undefined)
        }, 220)

        return () => window.clearTimeout(timerId)
    }, [draft, onCommitSearch, search])

    return (
        <BaseInput
            type="search"
            aria-label={tFilters("searchAriaLabel")}
            placeholder={tFilters("searchPlaceholder")}
            value={draft}
            onChange={event => setDraft(event.target.value)}
            icon={<Search className="size-4" />}
            endSlot={draft ? (
                <button type="button"
                        aria-label={tFilters("clearSearchAria")}
                        onClick={() => {
                            setDraft("")
                            onCommitSearch(undefined)
                        }}
                        className="grid size-5 cursor-pointer place-items-center rounded-full
                                   text-primary-70 transition-colors hover:bg-primary-30/60
                                   hover:text-primary"
                >
                    <X aria-hidden="true" className="size-3.5" />
                </button>
            ) : undefined}
            wrapperClassName="h-10"
            inputClassName="text-xs!"
        />
    )
}

const LIGHT_SWATCH_IDS = new Set<ProductColorId>(["white", "silver", "blue"])

function FilterPanelContent(
    {
        filters,
        categories,
        catalogMeta,
        facetCounts,
        activeCount,
        locale,
        onChange,
        onClear,
    }: FilterPanelContentProps
) {
    const tFilters = useTranslations("products.filters")

    const activeCategory = filters.category
        ? categories.find(item => item.id === filters.category)
        : undefined
    const hasCategory = Boolean(activeCategory)

    const [prevHasCategory, setPrevHasCategory] = useState(hasCategory)
    const [openSections, setOpenSections] = useState<Record<FilterSectionKey, boolean>>(
        () => createDefaultOpenSections(hasCategory)
    )

    if (prevHasCategory !== hasCategory) {
        setPrevHasCategory(hasCategory)
        setOpenSections(createDefaultOpenSections(hasCategory))
    }

    const toggleSection = (key: FilterSectionKey) => {
        setOpenSections(current => ({
            ...current,
            [key]: !current[key],
        }))
    }

    const toggleArrayValue = <T extends string>(list: T[], target: T): T[] => {
        return list.includes(target)
            ? list.filter(item => item !== target)
            : [...list, target]
    }

    return (
        <div className="flex flex-col">
            <div className="border-b border-primary/10 pb-3.5">
                <SearchFieldBody
                    key={filters.search ?? ""}
                    search={filters.search}
                    onCommitSearch={nextSearch =>
                        onChange({ ...filters, search: nextSearch })
                    }
                />
            </div>

            {activeCategory && (
                <CollapsibleFilterSection
                    title={tFilters("sections.subcategory")}
                    isOpen={openSections.subcategory}
                    onToggle={() => toggleSection("subcategory")}
                >
                    <div className="-ms-2.5">
                        <div onWheel={handleNestedWheel}
                             className="filter-scroll max-h-52 overflow-y-auto overscroll-contain"
                        >
                            <div className="filter-scroll-content flex flex-col gap-y-1 ps-2.5">
                                <BaseButton
                                    title={tFilters("allSubcategories")}
                                    ariaPressed={!filters.subcategory}
                                    onClick={() => onChange({ ...filters, subcategory: undefined })}
                                    className={`px-2.5 py-1.5 text-start text-xs font-semibold transition-colors
                                                ${!filters.subcategory
                                                    ? "bg-accent font-extrabold text-b"
                                                    : "text-primary-80 hover:bg-primary-30/50 hover:text-primary"
                                                }`}
                                />

                                {activeCategory.items.map(sub => {
                                    const isSelected = filters.subcategory === sub.id

                                    return (
                                        <BaseButton
                                            key={sub.id}
                                            title={sub.title}
                                            ariaPressed={isSelected}
                                            onClick={() => onChange({ ...filters, subcategory: sub.id })}
                                            className={`px-2.5 py-1.5 text-start text-xs transition-colors
                                                        ${isSelected
                                                            ? "bg-accent font-extrabold text-b"
                                                            : "font-medium text-primary-80 hover:bg-primary-30/50 hover:text-primary"
                                                        }`}
                                        />
                                    )
                                })}
                            </div>
                        </div>
                    </div>
                </CollapsibleFilterSection>
            )}

            <CollapsibleFilterSection
                title={tFilters("sections.price")}
                isOpen={openSections.price}
                onToggle={() => toggleSection("price")}
                badge={(filters.minPrice !== undefined || filters.maxPrice !== undefined) ? (
                    <span className="size-2 rounded-full bg-accent" />
                ) : undefined}
            >
                <PriceRangeSectionBody
                    key={`${filters.minPrice ?? ""}-${filters.maxPrice ?? ""}-${locale}`}
                    minPrice={filters.minPrice}
                    maxPrice={filters.maxPrice}
                    locale={locale}
                    currencyUnit={catalogMeta.currencyUnit}
                    onCommitPrices={(minPrice, maxPrice) =>
                        onChange({ ...filters, minPrice, maxPrice })
                    }
                />
            </CollapsibleFilterSection>

            <CollapsibleFilterSection
                title={tFilters("sections.brand")}
                isOpen={openSections.brand}
                onToggle={() => toggleSection("brand")}
                badge={filters.brands.length > 0 ? (
                    <span className="rounded-sm border border-accent/25 bg-accent/10 px-1.5 py-0.5
                                     text-xs leading-none font-extrabold text-accent tabular-nums"
                    >
                        {formatLocalizedNumber(filters.brands.length, locale)}
                    </span>
                ) : undefined}
            >
                <div className="flex flex-col gap-y-0.5">
                    {catalogMeta.brands.map(brand => (
                        <BaseCheckBox
                            key={brand.id}
                            checked={filters.brands.includes(brand.id)}
                            label={brand.label}
                            endSlot={formatLocalizedNumber(facetCounts.brands[brand.id] ?? 0, locale)}
                            onChange={() =>
                                onChange({
                                    ...filters,
                                    brands: toggleArrayValue(filters.brands, brand.id),
                                })
                            }
                        />
                    ))}
                </div>
            </CollapsibleFilterSection>

            <CollapsibleFilterSection
                title={tFilters("sections.type")}
                isOpen={openSections.type}
                onToggle={() => toggleSection("type")}
                badge={filters.types.length > 0 ? (
                    <span className="rounded-sm border border-accent/25 bg-accent/10 px-1.5 py-0.5
                                     text-xs leading-none font-extrabold text-accent tabular-nums"
                    >
                        {formatLocalizedNumber(filters.types.length, locale)}
                    </span>
                ) : undefined}
            >
                <div className="flex flex-col gap-y-0.5">
                    {catalogMeta.types.map(typeItem => (
                        <BaseCheckBox
                            key={typeItem.id}
                            checked={filters.types.includes(typeItem.id)}
                            label={typeItem.label}
                            endSlot={formatLocalizedNumber(facetCounts.types[typeItem.id] ?? 0, locale)}
                            onChange={() =>
                                onChange({
                                    ...filters,
                                    types: toggleArrayValue(filters.types, typeItem.id),
                                })
                            }
                        />
                    ))}
                </div>
            </CollapsibleFilterSection>

            <CollapsibleFilterSection
                title={tFilters("sections.color")}
                isOpen={openSections.color}
                onToggle={() => toggleSection("color")}
                badge={filters.colors.length > 0 ? (
                    <span className="rounded-sm border border-accent/25 bg-accent/10 px-1.5 py-0.5
                                     text-xs leading-none font-extrabold text-accent tabular-nums"
                    >
                        {formatLocalizedNumber(filters.colors.length, locale)}
                    </span>
                ) : undefined}
            >
                <div className="flex flex-wrap gap-1.5">
                    {catalogMeta.colors.map(color => {
                        const isSelected = filters.colors.includes(color.id)
                        const isLight = LIGHT_SWATCH_IDS.has(color.id)

                        return (
                            <button key={color.id}
                                    type="button"
                                    aria-pressed={isSelected}
                                    onClick={() =>
                                        onChange({
                                            ...filters,
                                            colors: toggleArrayValue(filters.colors, color.id),
                                        })
                                    }
                                    className={`inline-flex cursor-pointer items-center gap-x-2
                                                rounded-sm border px-2.5 py-1.5 text-xs transition-all
                                                duration-150 focus-visible:ring-2
                                                focus-visible:ring-accent/25 focus-visible:outline-none
                                                ${isSelected
                                                    ? "border-accent bg-accent/10 font-bold text-primary"
                                                    : "border-primary/15 bg-primary-20/50 font-medium text-primary-80 hover:border-primary/40 hover:text-primary"
                                                }`}
                            >
                                <span aria-hidden="true"
                                      className={`grid size-4 shrink-0 place-items-center rounded-full
                                                  border ${PRODUCT_COLOR_SWATCH_CLASSES[color.id]}`}
                                >
                                    {isSelected && (
                                        <Check
                                            strokeWidth={3}
                                            className={`size-2.5 ${isLight ? "text-b" : "text-w"}`}
                                        />
                                    )}
                                </span>

                                <span>{color.label}</span>

                                <span className="text-primary-60 tabular-nums">
                                    ({formatLocalizedNumber(facetCounts.colors[color.id] ?? 0, locale)})
                                </span>
                            </button>
                        )
                    })}
                </div>
            </CollapsibleFilterSection>

            <CollapsibleFilterSection
                title={tFilters("sections.availability")}
                isOpen={openSections.availability}
                onToggle={() => toggleSection("availability")}
            >
                <div className="flex flex-col gap-y-1">
                    <BaseCheckBox
                        checked={filters.inStockOnly}
                        label={tFilters("toggles.inStockOnly")}
                        onChange={checked =>
                            onChange({ ...filters, inStockOnly: checked })
                        }
                    />

                    <BaseCheckBox
                        checked={filters.onSaleOnly}
                        label={tFilters("toggles.onSaleOnly")}
                        onChange={checked =>
                            onChange({ ...filters, onSaleOnly: checked })
                        }
                    />
                </div>
            </CollapsibleFilterSection>

            {activeCount > 0 && (
                <div className="mt-3 hidden border-t border-primary/10 pt-3 lg:block">
                    <BaseButton
                        title={tFilters("activeCount", { count: formatLocalizedNumber(activeCount, locale) })}
                        onClick={onClear}
                        icon={<RotateCcw aria-hidden="true" className="size-3.5" />}
                        iconPosition="start"
                        className="flex w-full items-center justify-center gap-x-2 border
                                   border-danger/40 bg-danger/10 px-3 py-2 text-xs font-bold
                                   text-danger transition-colors duration-200
                                   hover:border-danger"
                    />
                </div>
            )}
        </div>
    )
}

type ProductFiltersSidebarProps = FilterPanelContentProps & {
    mobileOpen: boolean,
    onCloseMobile: () => void,
    totalCount: number,
}

export default function ProductFiltersSidebar(
    {
        filters,
        categories,
        catalogMeta,
        facetCounts,
        activeCount,
        locale,
        onChange,
        onClear,
        mobileOpen,
        onCloseMobile,
        totalCount,
    }: ProductFiltersSidebarProps
) {
    const tFilters = useTranslations("products.filters")
    const tToolbar = useTranslations("products.toolbar")
    const lenis = useLenis()

    useEffect(() => {
        if (!mobileOpen) return undefined

        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = "hidden"
        lenis?.stop()

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                onCloseMobile()
            }
        }

        window.addEventListener("keydown", handleEscape)

        return () => {
            document.body.style.overflow = previousOverflow
            lenis?.start()
            window.removeEventListener("keydown", handleEscape)
        }
    }, [lenis, mobileOpen, onCloseMobile])

    const formattedTotal = formatLocalizedNumber(totalCount, locale)

    return (
        <>
            <aside aria-label={tFilters("heading")}
                   className="hidden w-full min-w-0 self-start lg:sticky lg:top-24 lg:block"
            >
                <div className="glass bg-primary-10/60 p-4 text-primary xl:p-5">
                    <div className="mb-3.5 flex items-center justify-between gap-x-2 border-b
                                    border-primary/10 pb-3"
                    >
                        <h2 className="flex items-center gap-x-2 text-m font-extrabold text-primary">
                            <SlidersHorizontal aria-hidden="true" className="size-4 text-accent" />
                            <span>{tFilters("heading")}</span>
                        </h2>

                        {activeCount > 0 && (
                            <BaseButton
                                title={tToolbar("clearAll")}
                                onClick={onClear}
                                className="text-xs font-bold text-danger transition-opacity
                                           hover:opacity-80"
                            />
                        )}
                    </div>

                    <div className="-ms-2.5">
                        <div onWheel={handleNestedWheel}
                             className="filter-scroll max-h-[calc(100dvh-10.5rem)] overflow-y-auto
                                        overscroll-contain"
                        >
                            <div className="filter-scroll-content ps-2.5">
                                <FilterPanelContent
                                    filters={filters}
                                    categories={categories}
                                    catalogMeta={catalogMeta}
                                    facetCounts={facetCounts}
                                    activeCount={activeCount}
                                    locale={locale}
                                    onChange={onChange}
                                    onClear={onClear}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </aside>

            <div aria-hidden={!mobileOpen}
                 className={`fixed inset-0 z-50 lg:hidden
                             ${mobileOpen ? "pointer-events-auto visible" : "pointer-events-none invisible"}`}
            >
                <div onClick={onCloseMobile}
                     className={`absolute inset-0 bg-b/70 backdrop-blur-xs transition-opacity
                                 duration-300 motion-reduce:transition-none
                                 ${mobileOpen ? "opacity-100" : "opacity-0"}`}
                />

                <div role="dialog"
                     aria-modal="true"
                     aria-label={tFilters("heading")}
                     className={`glass absolute inset-x-0 bottom-0 flex max-h-[86dvh] flex-col
                                 rounded-t-xl rounded-b-none border-primary/25 bg-primary-10/95
                                 text-primary transition-transform duration-300 ease-out
                                 motion-reduce:transition-none md:inset-y-3 md:start-3 md:end-auto
                                 md:bottom-3 md:max-h-none md:w-96 md:rounded-sm
                                 ${mobileOpen
                                     ? "translate-y-0 md:translate-x-0"
                                     : "translate-y-full md:translate-y-0 md:ltr:-translate-x-[110%] md:rtl:translate-x-[110%]"
                                 }`}
                >
                    <div className="flex items-center justify-between gap-x-3 border-b
                                    border-primary/15 px-4 py-3.5 md:px-5"
                    >
                        <div className="flex items-center gap-x-2">
                            <SlidersHorizontal aria-hidden="true" className="size-4 text-accent" />
                            <h2 className="text-m font-extrabold text-primary">
                                {tFilters("heading")}
                            </h2>
                            {activeCount > 0 && (
                                <span className="rounded-sm bg-accent px-1.5 py-0.5 text-xs
                                                 leading-none font-extrabold text-b tabular-nums"
                                >
                                    {formatLocalizedNumber(activeCount, locale)}
                                </span>
                            )}
                        </div>

                        <BaseButton
                            ariaLabel={tFilters("mobile.closeAria")}
                            onClick={onCloseMobile}
                            icon={<X aria-hidden="true" className="size-4" />}
                            className="grid size-8 place-items-center border border-primary/25
                                       bg-primary-20/60 text-primary-80 transition-colors
                                       hover:border-accent hover:text-primary"
                        />
                    </div>

                    <div className="flex min-h-0 flex-1 flex-col ps-1.5 md:ps-2.5">
                        <div data-lenis-prevent
                             className="filter-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain py-3.5"
                        >
                            <div className="filter-scroll-content ps-2.5 pe-4 md:pe-5">
                                <FilterPanelContent
                                    filters={filters}
                                    categories={categories}
                                    catalogMeta={catalogMeta}
                                    facetCounts={facetCounts}
                                    activeCount={activeCount}
                                    locale={locale}
                                    onChange={onChange}
                                    onClear={onClear}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-x-2.5 border-t border-primary/15
                                    bg-primary-10/95 px-4 py-3 md:px-5"
                    >
                        <BaseButton
                            title={tToolbar("clearAll")}
                            disabled={activeCount === 0}
                            onClick={onClear}
                            className="flex-1 border border-danger/40 bg-danger/10 px-3 py-2.5
                                       text-xs font-bold text-danger transition-colors
                                       hover:border-danger disabled:opacity-40"
                        />

                        <BaseButton
                            title={tFilters("mobile.viewResults", { count: formattedTotal })}
                            onClick={onCloseMobile}
                            className="flex-[1.4] bg-accent px-4 py-2.5 text-xs font-extrabold
                                       text-b transition-colors hover:bg-accent-tints-40"
                        />
                    </div>
                </div>
            </div>
        </>
    )
}
