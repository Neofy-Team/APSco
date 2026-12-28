import type { AppLocale } from "./routing"

import enAccount from "@/messages/en/account.json"
import enAbout from "@/messages/en/about.json"
import enArticles from "@/messages/en/articles.json"
import enAuth from "@/messages/en/auth.json"
import enCart from "@/messages/en/cart.json"
import enCategories from "@/messages/en/categories.json"
import enCommon from "@/messages/en/common.json"
import enContact from "@/messages/en/contact.json"
import enFaq from "@/messages/en/faq.json"
import enHome from "@/messages/en/home.json"
import enLayout from "@/messages/en/layout.json"
import enProduct from "@/messages/en/product.json"
import enProducts from "@/messages/en/products.json"
import enRules from "@/messages/en/rules.json"

const enMessages = {
    account: enAccount,
    common: enCommon,
    layout: enLayout,
    home: enHome,
    about: enAbout,
    contact: enContact,
    auth: enAuth,
    cart: enCart,
    faq: enFaq,
    categories: enCategories,
    articles: enArticles,
    product: enProduct,
    products: enProducts,
    rules: enRules,
}

export type AppMessages = typeof enMessages

const localeLoaders: Record<AppLocale, () => Promise<AppMessages>> = {
    en: async () => enMessages,
    fa: async () => {
        const [account, common, layout, home, about, contact, auth, cart, faq, categories, articles, product, products, rules] = await Promise.all([
            import("@/messages/fa/account.json"),
            import("@/messages/fa/common.json"),
            import("@/messages/fa/layout.json"),
            import("@/messages/fa/home.json"),
            import("@/messages/fa/about.json"),
            import("@/messages/fa/contact.json"),
            import("@/messages/fa/auth.json"),
            import("@/messages/fa/cart.json"),
            import("@/messages/fa/faq.json"),
            import("@/messages/fa/categories.json"),
            import("@/messages/fa/articles.json"),
            import("@/messages/fa/product.json"),
            import("@/messages/fa/products.json"),
            import("@/messages/fa/rules.json"),
        ])

        return {
            account: account.default,
            common: common.default,
            layout: layout.default,
            home: home.default,
            about: about.default,
            contact: contact.default,
            auth: auth.default,
            cart: cart.default,
            faq: faq.default,
            categories: categories.default,
            articles: articles.default,
            product: product.default,
            products: products.default,
            rules: rules.default,
        } satisfies AppMessages
    },
    de: async () => {
        const [account, common, layout, home, about, contact, auth, cart, faq, categories, articles, product, products, rules] = await Promise.all([
            import("@/messages/de/account.json"),
            import("@/messages/de/common.json"),
            import("@/messages/de/layout.json"),
            import("@/messages/de/home.json"),
            import("@/messages/de/about.json"),
            import("@/messages/de/contact.json"),
            import("@/messages/de/auth.json"),
            import("@/messages/de/cart.json"),
            import("@/messages/de/faq.json"),
            import("@/messages/de/categories.json"),
            import("@/messages/de/articles.json"),
            import("@/messages/de/product.json"),
            import("@/messages/de/products.json"),
            import("@/messages/de/rules.json"),
        ])

        return {
            account: account.default,
            common: common.default,
            layout: layout.default,
            home: home.default,
            about: about.default,
            contact: contact.default,
            auth: auth.default,
            cart: cart.default,
            faq: faq.default,
            categories: categories.default,
            articles: articles.default,
            product: product.default,
            products: products.default,
            rules: rules.default,
        } satisfies AppMessages
    },
    ar: async () => {
        const [account, common, layout, home, about, contact, auth, cart, faq, categories, articles, product, products, rules] = await Promise.all([
            import("@/messages/ar/account.json"),
            import("@/messages/ar/common.json"),
            import("@/messages/ar/layout.json"),
            import("@/messages/ar/home.json"),
            import("@/messages/ar/about.json"),
            import("@/messages/ar/contact.json"),
            import("@/messages/ar/auth.json"),
            import("@/messages/ar/cart.json"),
            import("@/messages/ar/faq.json"),
            import("@/messages/ar/categories.json"),
            import("@/messages/ar/articles.json"),
            import("@/messages/ar/product.json"),
            import("@/messages/ar/products.json"),
            import("@/messages/ar/rules.json"),
        ])

        return {
            account: account.default,
            common: common.default,
            layout: layout.default,
            home: home.default,
            about: about.default,
            contact: contact.default,
            auth: auth.default,
            cart: cart.default,
            faq: faq.default,
            categories: categories.default,
            articles: articles.default,
            product: product.default,
            products: products.default,
            rules: rules.default,
        } satisfies AppMessages
    },
}

export async function getMessagesForLocale(locale: AppLocale): Promise<AppMessages> {
    return localeLoaders[locale]()
}
