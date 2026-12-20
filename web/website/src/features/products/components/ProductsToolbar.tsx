"use client"

import { ArrowUpDown, SlidersHorizontal, X } from "lucide-react"
import { useTranslations } from "next-intl"
import BaseButton from "@/components/Ui/BaseButton"
import DropDown from "@/components/Ui/DropDown"
import type { DropDownOption } from "@/components/Ui/DropDown"
import type { AppLocale } from "@/i18n/routing"
import { formatLocalizedNumber, getLocalePriceConfig } from "../price-range"
import {
    PRODUCT_SORTS,
    hasAnyRemovableFilters,
    type ProductFilters,
    type ProductSort,
    type ProductsCatalogMeta,
} from "../products"

type ActiveChip = {
    key: string,
    label: string,
    onRemove: () => void,
}

type ProductsToolbarProps = {
    filters: ProductFilters,
    catalogMeta: ProductsCatalogMeta,
    totalCount: number,
    activeFilterCount: number,
    locale: AppLocale,
    onChange: (next: ProductFilters) => void,
    onClear: () => void,
    onOpenMobileFilters: () => void,
}

export default function ProductsToolbar(
    {
        filters,
        catalogMeta,
        totalCount,
        activeFilterCount,
        locale,
        onChange,
        onClear,
        onOpenMobileFilters,
    }: ProductsToolbarProps
) {
    const tToolbar = useTranslations("products.toolbar")
    const tFilters = useTranslations("products.filters")
    const priceConfig = getLocalePriceConfig(locale)

    const sortOptions: DropDownOption<ProductSort>[] = PRODUCT_SORTS.map(sortKey => ({
        value: sortKey,
        label: tToolbar(`sort.${sortKey}`),
    }))

    const formatChipPrice = (amount: number) => {
        const formatted = formatLocalizedNumber(amount, locale)
        return priceConfig.currencyPosition === "prefix"
            ? `${catalogMeta.currencyUnit}${formatted}`
            : `${formatted} ${catalogMeta.currencyUnit}`
    }

    const activeChips: ActiveChip[] = []

    if (filters.search) {
        activeChips.push({
            key: "search",
            label: `“${filters.search}”`,
            onRemove: () => onChange({ ...filters, search: undefined }),
        })
    }

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
        const minLabel = formatChipPrice(filters.minPrice ?? 0)
        const maxLabel = formatChipPrice(filters.maxPrice ?? priceConfig.maxAmount)

        activeChips.push({
            key: "price",
            label: tFilters("price.rangeSummary", { min: minLabel, max: maxLabel }),
            onRemove: () => onChange({ ...filters, minPrice: undefined, maxPrice: undefined }),
        })
    }

    filters.brands.forEach(brandId => {
        const label = catalogMeta.brands.find(item => item.id === brandId)?.label ?? brandId
        activeChips.push({
            key: `brand-${brandId}`,
            label,
            onRemove: () =>
                onChange({
                    ...filters,
                    brands: filters.brands.filter(item => item !== brandId),
                }),
        })
    })

    filters.types.forEach(typeId => {
        const label = catalogMeta.types.find(item => item.id === typeId)?.label ?? typeId
        activeChips.push({
            key: `type-${typeId}`,
            label,
            onRemove: () =>
                onChange({
                    ...filters,
                    types: filters.types.filter(item => item !== typeId),
                }),
        })
    })

    filters.colors.forEach(colorId => {
        const label = catalogMeta.colors.find(item => item.id === colorId)?.label ?? colorId
        activeChips.push({
            key: `color-${colorId}`,
            label,
            onRemove: () =>
                onChange({
                    ...filters,
                    colors: filters.colors.filter(item => item !== colorId),
                }),
        })
    })

    if (filters.inStockOnly) {
        activeChips.push({
            key: "in-stock",
            label: tFilters("toggles.inStockOnly"),
            onRemove: () => onChange({ ...filters, inStockOnly: false }),
        })
    }

    if (filters.onSaleOnly) {
        activeChips.push({
            key: "on-sale",
            label: tFilters("toggles.onSaleOnly"),
            onRemove: () => onChange({ ...filters, onSaleOnly: false }),
        })
    }

    const canClearAll = hasAnyRemovableFilters(filters)

    return (
        <div className="relative z-20 isolate px-3 py-2.5 text-primary min-[420px]:px-4 md:px-5 md:py-3">
            <span aria-hidden="true"
                  className="glass pointer-events-none absolute inset-0 -z-10 bg-primary-10/60"
            />

            <div className="flex items-center justify-between gap-x-2 md:gap-x-3">
                <div className="flex min-w-0 items-center gap-x-2 md:gap-x-3">
                    <button type="button"
                            aria-label={tToolbar("openFiltersAria")}
                            onClick={onOpenMobileFilters}
                            className="relative inline-flex size-8.5 shrink-0 cursor-pointer
                                       items-center justify-center rounded-[.2rem] border
                                       border-primary/25 bg-primary-20/60 text-primary
                                       transition-colors duration-200 hover:border-accent
                                       hover:bg-primary-30/70 focus-visible:ring-2
                                       focus-visible:ring-accent/25 focus-visible:outline-none
                                       md:h-9 md:w-auto md:gap-x-2 md:px-3 lg:hidden"
                    >
                        <SlidersHorizontal aria-hidden="true" className="size-4 shrink-0 text-accent" />

                        <span className="hidden text-xs font-bold md:inline">
                            {tToolbar("openFilters")}
                        </span>

                        {activeFilterCount > 0 && (
                            <span className="absolute -top-1.5 -end-1.5 grid min-w-4 place-items-center
                                             rounded-full bg-accent px-1 py-0.5 text-[0.65rem]
                                             leading-none font-extrabold text-b tabular-nums
                                             md:static md:rounded-sm md:px-1.5 md:text-xs"
                            >
                                {formatLocalizedNumber(activeFilterCount, locale)}
                            </span>
                        )}
                    </button>

                    <div className="flex min-w-0 items-center gap-x-2">
                        <span className="hidden shrink-0 items-center gap-x-1.5 text-xs font-bold
                                         text-primary-70 md:inline-flex md:text-s"
                        >
                            <ArrowUpDown aria-hidden="true" className="size-3.5 text-accent" />
                            <span>{tToolbar("sortLabel")}</span>
                        </span>

                        <div className="min-w-0 xl:hidden">
                            <DropDown
                                options={sortOptions}
                                value={filters.sort}
                                onChange={nextSort => onChange({ ...filters, sort: nextSort })}
                                ariaLabel={tToolbar("sortAriaLabel")}
                                align="start"
                                showFullLabel
                                icon={<ArrowUpDown className="size-3.5 md:hidden" />}
                                className="max-w-full"
                                triggerClassName="max-w-38 min-[375px]:max-w-46 min-[440px]:max-w-56 md:max-w-60"
                                menuClassName="w-52 min-[420px]:w-56"
                            />
                        </div>

                        <div role="group"
                             aria-label={tToolbar("sortAriaLabel")}
                             className="hidden items-center gap-1 xl:flex"
                        >
                            {sortOptions.map(option => {
                                const isActive = filters.sort === option.value

                                return (
                                    <BaseButton
                                        key={option.value}
                                        title={option.label}
                                        ariaPressed={isActive}
                                        onClick={() => onChange({ ...filters, sort: option.value })}
                                        className={`px-2.5 py-1.5 text-xs transition-colors duration-150
                                                    ${isActive
                                                        ? "bg-accent font-extrabold text-b"
                                                        : "font-semibold text-primary-80 hover:bg-primary-20/70 hover:text-primary"
                                                    }`}
                                    />
                                )
                            })}
                        </div>
                    </div>
                </div>

                <p className="ms-auto shrink-0 whitespace-nowrap text-xs font-bold
                              text-primary-80 tabular-nums md:text-s"
                >
                    {tToolbar("totalCount", {
                        count: formatLocalizedNumber(totalCount, locale),
                    })}
                </p>
            </div>

            {(activeChips.length > 0 || canClearAll) && (
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t
                                border-primary/10 pt-2.5"
                >
                    {activeChips.map(chip => (
                        <button key={chip.key}
                                type="button"
                                aria-label={tToolbar("removeFilterAria", { label: chip.label })}
                                onClick={chip.onRemove}
                                className="inline-flex max-w-full cursor-pointer items-center
                                           gap-x-1.5 rounded-sm border border-accent/25
                                           bg-accent/10 px-2.5 py-1 text-xs font-bold text-accent
                                           transition-colors hover:border-accent
                                           focus-visible:ring-2 focus-visible:ring-accent/25
                                           focus-visible:outline-none"
                        >
                            <span className="truncate">{chip.label}</span>
                            <X aria-hidden="true" className="size-3 shrink-0" />
                        </button>
                    ))}

                    {canClearAll && (
                        <BaseButton
                            title={tToolbar("clearAll")}
                            onClick={onClear}
                            className="ms-auto px-2 py-1 text-xs font-bold text-danger
                                       transition-opacity hover:opacity-80"
                        />
                    )}
                </div>
            )}
        </div>
    )
}
