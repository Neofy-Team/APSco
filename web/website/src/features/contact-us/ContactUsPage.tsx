import { getTranslations } from "next-intl/server"

export default async function ContactUsPage() {
    const t = await getTranslations("contact")

    return (
        <div>
            {t("title")}
        </div>
    )
}
