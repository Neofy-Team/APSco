"use client"

import type { ReactNode } from "react"
import { Check } from "lucide-react"

export type SelectableCardItem<T extends string> = {
    id: T,
    title: string,
    badge: string,
    meta?: string,
    description: string,
    icon: ReactNode,
}

type SelectableOptionGroupProps<T extends string> = {
    heading: string,
    subtitle: string,
    items: SelectableCardItem<T>[],
    selectedId: T,
    onSelect: (id: T) => void,
}

export default function SelectableOptionGroup<T extends string>(
    {
        heading,
        subtitle,
        items,
        selectedId,
        onSelect,
    }: SelectableOptionGroupProps<T>
) {
    return (
        <div className="flex flex-col gap-y-3.5">
            <div className="flex flex-col gap-y-1">
                <div className="flex items-center gap-x-3">
                    <h3 className="text-m font-extrabold text-primary md:text-l">
                        {heading}
                    </h3>
                    <span aria-hidden="true"
                          className="h-px flex-1 border-t border-dashed border-primary/25"
                    />
                </div>

                <p className="text-xs leading-relaxed text-primary-80">
                    {subtitle}
                </p>
            </div>

            <div role="radiogroup"
                 aria-label={heading}
                 className="grid grid-cols-1 gap-3 md:grid-cols-3"
            >
                {items.map(item => {
                    const isSelected = item.id === selectedId

                    return (
                        <button key={item.id}
                                type="button"
                                role="radio"
                                aria-checked={isSelected}
                                onClick={() => onSelect(item.id)}
                                className={`flex min-w-0 cursor-pointer flex-col justify-between gap-y-3
                                            rounded-sm border p-3.5 text-start transition-all duration-200
                                            focus-visible:ring-2 focus-visible:ring-accent/25
                                            focus-visible:outline-none md:p-4
                                            ${isSelected
                                                ? "border-accent bg-accent/10 ring-1 ring-accent/25"
                                                : "border-primary/25 bg-primary-20/50 hover:border-primary/40 hover:bg-primary-20/70"
                                            }`}
                        >
                            <div className="flex flex-col gap-y-2.5">
                                <div className="flex items-start justify-between gap-2">
                                    <span className={`grid size-10 shrink-0 place-items-center rounded-sm border
                                                      ${isSelected
                                                          ? "border-accent bg-accent text-b"
                                                          : "border-primary/25 bg-primary-10/60 text-accent"
                                                      }`}
                                    >
                                        {item.icon}
                                    </span>

                                    <span className={`grid size-5 shrink-0 place-items-center rounded-full border
                                                      transition-colors
                                                      ${isSelected
                                                          ? "border-accent bg-accent text-b"
                                                          : "border-primary/40 bg-primary-10/60"
                                                      }`}
                                    >
                                        {isSelected && <Check aria-hidden="true" className="size-3 stroke-[3]" />}
                                    </span>
                                </div>

                                <div className="flex flex-col gap-y-1">
                                    <span className="text-s leading-snug font-extrabold text-primary wrap-break-word">
                                        {item.title}
                                    </span>

                                    <p className="text-xs leading-relaxed text-primary-80 wrap-break-word">
                                        {item.description}
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-1.5 border-t
                                            border-primary/10 pt-2.5"
                            >
                                <span className={`rounded-xs px-2 py-0.5 text-[11px] font-bold
                                                  ${isSelected
                                                      ? "bg-accent text-b"
                                                      : "border border-primary/25 bg-primary-10/60 text-accent"
                                                  }`}
                                >
                                    {item.badge}
                                </span>

                                {item.meta && (
                                    <span className="text-[11px] font-semibold text-primary-70">
                                        {item.meta}
                                    </span>
                                )}
                            </div>
                        </button>
                    )
                })}
            </div>
        </div>
    )
}
