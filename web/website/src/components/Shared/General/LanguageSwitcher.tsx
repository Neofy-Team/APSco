"use client"

import { useTransition } from "react"
import { Globe } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import DropDown from "@/components/Ui/DropDown"
import type { DropDownOption } from "@/components/Ui/DropDown"
import { usePathname, useRouter } from "@/i18n/navigation"
import { localeList } from "@/i18n/routing"
import type { AppLocale } from "@/i18n/routing"

export const LOCALE_STORAGE_KEY = "apsco-locale"

const languageOptions: DropDownOption<AppLocale>[] = localeList.map(item => ({
    value: item.code,
    label: item.nativeName,
    shortLabel: item.shortLabel,
    lang: item.code,
    dir: item.dir,
}))

type LanguageSwitcherProps = {
    placement?: "bottom" | "top",
    align?: "start" | "end",
    showFullLabelOnDesktop?: boolean,
    showFullLabel?: boolean,
    className?: string,
    triggerClassName?: string,
}

export default function LanguageSwitcher(
    {
        placement = "bottom",
        align = "end",
        showFullLabelOnDesktop = false,
        showFullLabel = false,
        className = "",
        triggerClassName = "",
    }: LanguageSwitcherProps
) {
    const locale = useLocale()
    const t = useTranslations("common.languageSwitcher")
    const router = useRouter()
    const pathname = usePathname()
    const [isPending, startTransition] = useTransition()

    const handleChange = (nextLocale: AppLocale) => {
        try {
            window.localStorage.setItem(LOCALE_STORAGE_KEY, nextLocale)
        } catch {
            void 0
        }

        const searchParams = typeof window !== "undefined"
            ? new URLSearchParams(window.location.search)
            : null
        const query = searchParams && Array.from(searchParams.keys()).length > 0
            ? Object.fromEntries(searchParams.entries())
            : undefined

        startTransition(() => {
            if (query) {
                router.replace({ pathname, query }, { locale: nextLocale })
            } else {
                router.replace(pathname, { locale: nextLocale })
            }
        })
    }

    return (
        <DropDown
            options={languageOptions}
            value={locale}
            onChange={handleChange}
            ariaLabel={t("label")}
            menuAriaLabel={t("menuLabel")}
            icon={<Globe className="size-4" />}
            placement={placement}
            align={align}
            showFullLabelOnDesktop={showFullLabelOnDesktop}
            showFullLabel={showFullLabel}
            disabled={isPending}
            className={className}
            triggerClassName={triggerClassName}
        />
    )
}
