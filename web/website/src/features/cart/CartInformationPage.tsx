"use client"

import type { FormEvent } from "react"
import {
    AlertCircle,
    Building2,
    Check,
    Globe,
    Hash,
    Mail,
    MapPin,
    MessageSquareText,
    Phone,
    PhoneCall,
    UserRound,
} from "lucide-react"
import { useTranslations } from "next-intl"
import BaseInput from "@/components/Ui/BaseInput"
import { usePanel } from "@/features/account/store"
import { Link } from "@/i18n/navigation"
import { useCartCheckout } from "./CartCheckoutContext"

export default function CartInformationPage() {
    const t = useTranslations("cart.info")
    const { addresses } = usePanel()
    const {
        region,
        iranInfo,
        iranErrors,
        updateIranField,
        selectedSavedAddressId,
        applySavedAddress,
        intlInfo,
        intlErrors,
        updateIntlField,
        hasFormErrorBanner,
        handlePrimaryAction,
    } = useCartCheckout()

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        handlePrimaryAction()
    }

    if (region === "international") {
        return (
            <section aria-labelledby="intl-checkout-heading"
                     className="glass flex min-w-0 flex-col gap-y-5 bg-primary-10/70 p-3.5
                                min-[420px]:p-4 md:p-6"
            >
                <div className="flex flex-col gap-y-2 border-b border-primary/15 pb-4">
                    <h2 id="intl-checkout-heading"
                        className="text-l leading-snug font-extrabold text-primary md:text-xl"
                    >
                        {t("intlHeading")}
                    </h2>
                    <p className="text-xs leading-relaxed text-primary-80 md:text-s">
                        {t("intlSubtitle")}
                    </p>
                </div>

                <div className="flex flex-col gap-y-2.5 rounded-sm border border-accent/25
                                bg-accent/10 p-3.5 md:p-4"
                >
                    <p className="flex items-center gap-x-2 text-xs font-extrabold text-accent md:text-s">
                        <Globe aria-hidden="true" className="size-4 shrink-0" />
                        <span>{t("intlBannerTitle")}</span>
                    </p>

                    <div className="grid grid-cols-1 gap-2 text-xs font-semibold text-primary-90 md:grid-cols-3">
                        <div className="rounded-sm border border-primary/15 bg-primary-10/60 px-3 py-2">
                            {t("intlBannerSteps.s1")}
                        </div>
                        <div className="rounded-sm border border-primary/15 bg-primary-10/60 px-3 py-2">
                            {t("intlBannerSteps.s2")}
                        </div>
                        <div className="rounded-sm border border-primary/15 bg-primary-10/60 px-3 py-2">
                            {t("intlBannerSteps.s3")}
                        </div>
                    </div>
                </div>

                {hasFormErrorBanner && (
                    <div role="alert"
                         className="flex items-center gap-x-2.5 rounded-sm border border-danger/80
                                    bg-danger/10 px-3.5 py-2.5 text-xs font-bold text-danger md:text-s"
                    >
                        <AlertCircle aria-hidden="true" className="size-4.5 shrink-0" />
                        <span>{t("errors.formBanner")}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-y-5">
                    <div className="grid grid-cols-1 gap-x-4 gap-y-5 md:grid-cols-2">
                        <BaseInput
                            data-cart-field="fullName"
                            name="fullName"
                            required
                            autoComplete="name"
                            maxLength={120}
                            trimOnBlur
                            label={t("fields.fullName")}
                            placeholder={t("fields.fullNamePlaceholder")}
                            value={intlInfo.fullName}
                            error={intlErrors.fullName ? t(`errors.${intlErrors.fullName}`) : undefined}
                            onChange={event => updateIntlField("fullName", event.target.value)}
                            icon={<UserRound aria-hidden="true" className="size-4.5" />}
                            containerClassName="min-w-0"
                        />

                        <BaseInput
                            data-cart-field="email"
                            name="email"
                            type="email"
                            required
                            dir="ltr"
                            autoComplete="email"
                            maxLength={254}
                            trimOnBlur
                            label={t("fields.email")}
                            placeholder={t("fields.emailPlaceholder")}
                            value={intlInfo.email}
                            error={intlErrors.email ? t(`errors.${intlErrors.email}`) : undefined}
                            onChange={event => updateIntlField("email", event.target.value)}
                            icon={<Mail aria-hidden="true" className="size-4.5" />}
                            containerClassName="min-w-0"
                        />

                        <BaseInput
                            data-cart-field="phone"
                            name="phone"
                            type="tel"
                            required
                            dir="ltr"
                            autoComplete="tel"
                            maxLength={24}
                            trimOnBlur
                            label={t("fields.phone")}
                            placeholder={t("fields.phonePlaceholderIntl")}
                            value={intlInfo.phone}
                            error={intlErrors.phone ? t(`errors.${intlErrors.phone}`) : undefined}
                            onChange={event => updateIntlField("phone", event.target.value)}
                            icon={<Phone aria-hidden="true" className="size-4.5" />}
                            containerClassName="min-w-0"
                        />

                        <BaseInput
                            data-cart-field="company"
                            name="company"
                            autoComplete="organization"
                            maxLength={120}
                            trimOnBlur
                            label={t("fields.company")}
                            placeholder={t("fields.companyPlaceholder")}
                            value={intlInfo.company}
                            onChange={event => updateIntlField("company", event.target.value)}
                            icon={<Building2 aria-hidden="true" className="size-4.5" />}
                            containerClassName="min-w-0"
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-x-4 gap-y-5 md:grid-cols-2 xl:grid-cols-3">
                        <BaseInput
                            data-cart-field="country"
                            name="country"
                            required
                            autoComplete="country-name"
                            maxLength={80}
                            trimOnBlur
                            label={t("fields.country")}
                            placeholder={t("fields.countryPlaceholder")}
                            value={intlInfo.country}
                            error={intlErrors.country ? t(`errors.${intlErrors.country}`) : undefined}
                            onChange={event => updateIntlField("country", event.target.value)}
                            icon={<Globe aria-hidden="true" className="size-4.5" />}
                            containerClassName="min-w-0"
                        />

                        <BaseInput
                            data-cart-field="city"
                            name="city"
                            required
                            autoComplete="address-level2"
                            maxLength={80}
                            trimOnBlur
                            label={t("fields.city")}
                            placeholder={t("fields.cityPlaceholder")}
                            value={intlInfo.city}
                            error={intlErrors.city ? t(`errors.${intlErrors.city}`) : undefined}
                            onChange={event => updateIntlField("city", event.target.value)}
                            icon={<MapPin aria-hidden="true" className="size-4.5" />}
                            containerClassName="min-w-0"
                        />

                        <BaseInput
                            data-cart-field="postalCode"
                            name="postalCode"
                            dir="ltr"
                            autoComplete="postal-code"
                            maxLength={20}
                            trimOnBlur
                            label={t("fields.postalCode")}
                            placeholder={t("fields.postalCodePlaceholderIntl")}
                            value={intlInfo.postalCode}
                            onChange={event => updateIntlField("postalCode", event.target.value)}
                            icon={<Hash aria-hidden="true" className="size-4.5" />}
                            containerClassName="min-w-0 md:col-span-2 xl:col-span-1"
                        />
                    </div>

                    <BaseInput
                        data-cart-field="address"
                        name="address"
                        required
                        autoComplete="street-address"
                        maxLength={240}
                        trimOnBlur
                        label={t("fields.address")}
                        placeholder={t("fields.addressPlaceholder")}
                        value={intlInfo.address}
                        error={intlErrors.address ? t(`errors.${intlErrors.address}`) : undefined}
                        onChange={event => updateIntlField("address", event.target.value)}
                        icon={<MapPin aria-hidden="true" className="size-4.5" />}
                        containerClassName="min-w-0"
                    />

                    <div className="flex flex-col gap-y-1.5">
                        <label htmlFor="intl-order-notes"
                               className="flex items-center gap-x-1.5 text-xs font-bold text-primary-80"
                        >
                            <MessageSquareText aria-hidden="true" className="size-4 text-accent" />
                            <span>{t("fields.notes")}</span>
                        </label>

                        <textarea id="intl-order-notes"
                                  name="notes"
                                  rows={3}
                                  maxLength={600}
                                  placeholder={t("fields.notesPlaceholderIntl")}
                                  value={intlInfo.notes}
                                  onChange={event => updateIntlField("notes", event.target.value)}
                                  className="w-full rounded-sm border border-primary/25 bg-primary-20/50
                                             p-3.5 text-s text-primary outline-none transition-all
                                             duration-200 placeholder:text-primary-60
                                             hover:border-primary/40 focus:border-accent
                                             focus:bg-primary-20/70 focus:ring-2 focus:ring-accent/25"
                        />
                    </div>

                    <button type="submit" className="sr-only" tabIndex={-1}>
                        submit
                    </button>
                </form>
            </section>
        )
    }

    return (
        <section aria-labelledby="iran-checkout-heading"
                 className="glass flex min-w-0 flex-col gap-y-5 bg-primary-10/70 p-3.5
                            min-[420px]:p-4 md:p-6"
        >
            <div className="flex flex-col gap-y-2 border-b border-primary/15 pb-4">
                <h2 id="iran-checkout-heading"
                    className="text-l leading-snug font-extrabold text-primary md:text-xl"
                >
                    {t("iranHeading")}
                </h2>
                <p className="text-xs leading-relaxed text-primary-80 md:text-s">
                    {t("iranSubtitle")}
                </p>
            </div>

            {addresses.length > 0 && (
                <div className="flex flex-col gap-y-2.5 rounded-sm border border-primary/15
                                bg-primary-20/50 p-3.5"
                >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-accent">
                            {t("savedAddressesTitle")}
                        </span>

                        <Link
                            href="/account/addresses/"
                            className="text-xs font-semibold text-primary-80 transition-colors
                                       hover:text-accent"
                        >
                            {t("manageAddresses")}
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                        {addresses.map(address => {
                            const isSelected = selectedSavedAddressId === address.id

                            return (
                                <button key={address.id}
                                        type="button"
                                        onClick={() => applySavedAddress(address)}
                                        className={`flex min-w-0 cursor-pointer flex-col gap-y-1 rounded-sm
                                                    border p-3 text-start transition-all duration-200
                                                    focus-visible:ring-2 focus-visible:ring-accent/25
                                                    focus-visible:outline-none
                                                    ${isSelected
                                                        ? "border-accent bg-accent/10 ring-1 ring-accent/25"
                                                        : "border-primary/25 bg-primary-10/60 hover:border-primary/40"
                                                    }`}
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="truncate text-s font-bold text-primary">
                                            {address.city} · {address.recipientName}
                                        </span>
                                        {isSelected && (
                                            <span className="inline-flex shrink-0 items-center gap-x-1 text-xs
                                                             font-bold text-accent"
                                            >
                                                <Check aria-hidden="true" className="size-3.5" />
                                                {t("selectedAddress")}
                                            </span>
                                        )}
                                    </div>
                                    <span className="line-clamp-1 text-xs text-primary-80">
                                        {address.line1}
                                    </span>
                                    <span dir="ltr" className="text-start text-xs text-primary-70 tabular-nums">
                                        {address.phone}
                                    </span>
                                </button>
                            )
                        })}
                    </div>
                </div>
            )}

            {hasFormErrorBanner && (
                <div role="alert"
                     className="flex items-center gap-x-2.5 rounded-sm border border-danger/80
                                bg-danger/10 px-3.5 py-2.5 text-xs font-bold text-danger md:text-s"
                >
                    <AlertCircle aria-hidden="true" className="size-4.5 shrink-0" />
                    <span>{t("errors.formBanner")}</span>
                </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-y-5">
                <div className="grid grid-cols-1 gap-x-4 gap-y-5 md:grid-cols-2">
                    <BaseInput
                        data-cart-field="fullName"
                        name="fullName"
                        required
                        autoComplete="name"
                        maxLength={120}
                        trimOnBlur
                        label={t("fields.fullName")}
                        placeholder={t("fields.fullNamePlaceholder")}
                        value={iranInfo.fullName}
                        error={iranErrors.fullName ? t(`errors.${iranErrors.fullName}`) : undefined}
                        onChange={event => updateIranField("fullName", event.target.value)}
                        icon={<UserRound aria-hidden="true" className="size-4.5" />}
                        containerClassName="min-w-0"
                    />

                    <BaseInput
                        data-cart-field="phone"
                        name="phone"
                        type="tel"
                        required
                        dir="ltr"
                        autoComplete="tel"
                        maxLength={15}
                        trimOnBlur
                        label={t("fields.phone")}
                        placeholder={t("fields.phonePlaceholderIran")}
                        value={iranInfo.phone}
                        error={iranErrors.phone ? t(`errors.${iranErrors.phone}`) : undefined}
                        onChange={event => updateIranField("phone", event.target.value)}
                        icon={<Phone aria-hidden="true" className="size-4.5" />}
                        containerClassName="min-w-0"
                    />

                    <BaseInput
                        data-cart-field="province"
                        name="province"
                        required
                        autoComplete="address-level1"
                        maxLength={80}
                        trimOnBlur
                        label={t("fields.province")}
                        placeholder={t("fields.provincePlaceholder")}
                        value={iranInfo.province}
                        error={iranErrors.province ? t(`errors.${iranErrors.province}`) : undefined}
                        onChange={event => updateIranField("province", event.target.value)}
                        icon={<MapPin aria-hidden="true" className="size-4.5" />}
                        containerClassName="min-w-0"
                    />

                    <BaseInput
                        data-cart-field="city"
                        name="city"
                        required
                        autoComplete="address-level2"
                        maxLength={80}
                        trimOnBlur
                        label={t("fields.city")}
                        placeholder={t("fields.cityPlaceholder")}
                        value={iranInfo.city}
                        error={iranErrors.city ? t(`errors.${iranErrors.city}`) : undefined}
                        onChange={event => updateIranField("city", event.target.value)}
                        icon={<Building2 aria-hidden="true" className="size-4.5" />}
                        containerClassName="min-w-0"
                    />

                    <BaseInput
                        data-cart-field="postalCode"
                        name="postalCode"
                        inputRule="integer"
                        required
                        dir="ltr"
                        autoComplete="postal-code"
                        maxLength={10}
                        trimOnBlur
                        label={t("fields.postalCode")}
                        placeholder={t("fields.postalCodePlaceholderIran")}
                        value={iranInfo.postalCode}
                        error={iranErrors.postalCode ? t(`errors.${iranErrors.postalCode}`) : undefined}
                        onChange={event => updateIranField("postalCode", event.target.value)}
                        icon={<Hash aria-hidden="true" className="size-4.5" />}
                        containerClassName="min-w-0"
                    />

                    <BaseInput
                        data-cart-field="landline"
                        name="landline"
                        type="tel"
                        dir="ltr"
                        maxLength={15}
                        trimOnBlur
                        label={t("fields.landline")}
                        placeholder={t("fields.landlinePlaceholder")}
                        value={iranInfo.landline}
                        error={iranErrors.landline ? t(`errors.${iranErrors.landline}`) : undefined}
                        onChange={event => updateIranField("landline", event.target.value)}
                        icon={<PhoneCall aria-hidden="true" className="size-4.5" />}
                        containerClassName="min-w-0"
                    />

                    <BaseInput
                        data-cart-field="address"
                        name="address"
                        required
                        autoComplete="street-address"
                        maxLength={240}
                        trimOnBlur
                        label={t("fields.address")}
                        placeholder={t("fields.addressPlaceholder")}
                        value={iranInfo.address}
                        error={iranErrors.address ? t(`errors.${iranErrors.address}`) : undefined}
                        onChange={event => updateIranField("address", event.target.value)}
                        icon={<MapPin aria-hidden="true" className="size-4.5" />}
                        containerClassName="min-w-0 md:col-span-2"
                    />
                </div>

                <div className="flex flex-col gap-y-1.5">
                    <label htmlFor="iran-order-notes"
                           className="flex items-center gap-x-1.5 text-xs font-bold text-primary-80"
                    >
                        <MessageSquareText aria-hidden="true" className="size-4 text-accent" />
                        <span>{t("fields.notes")}</span>
                    </label>

                    <textarea id="iran-order-notes"
                              name="notes"
                              rows={2}
                              maxLength={400}
                              placeholder={t("fields.notesPlaceholderIran")}
                              value={iranInfo.notes}
                              onChange={event => updateIranField("notes", event.target.value)}
                              className="w-full rounded-sm border border-primary/25 bg-primary-20/50
                                         p-3.5 text-s text-primary outline-none transition-all
                                         duration-200 placeholder:text-primary-60
                                         hover:border-primary/40 focus:border-accent
                                         focus:bg-primary-20/70 focus:ring-2 focus:ring-accent/25"
                    />
                </div>

                <button type="submit" className="sr-only" tabIndex={-1}>
                    submit
                </button>
            </form>
        </section>
    )
}
