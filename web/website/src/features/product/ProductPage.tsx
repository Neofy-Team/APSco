import { getTranslations } from "next-intl/server"
import Breadcrumb from "@/components/Shared/General/Breadcrumb"
import JsonLd from "@/components/Shared/General/JsonLd"
import type { AppLocale } from "@/i18n/routing"
import ProductArticlesSlider from "./components/ProductArticlesSlider"
import ProductCommentsSection from "./components/ProductCommentsSection"
import ProductGallery from "./components/ProductGallery"
import ProductHeaderInfo from "./components/ProductHeaderInfo"
import ProductInfoTabs from "./components/ProductInfoTabs"
import ProductMobileBar from "./components/ProductMobileBar"
import ProductPurchasePanel from "./components/ProductPurchasePanel"
import ProductQuickSpecs from "./components/ProductQuickSpecs"
import ProductSimilarSlider from "./components/ProductSimilarSlider"
import ProductVariantSelector from "./components/ProductVariantSelector"
import { ProductProvider } from "./ProductProvider"
import type { ProductComment, ProductDetailData } from "./product-detail"

type ProductPageProps = {
    detail: ProductDetailData,
    locale: AppLocale,
}

const CURRENCY_CODES: Record<AppLocale, string> = {
    en: "USD",
    fa: "IRR",
    de: "EUR",
    ar: "USD",
}

export default async function ProductPage({ detail, locale }: ProductPageProps) {
    const [tCommon, tHeader, tSeed] = await Promise.all([
        getTranslations("common.breadcrumbs"),
        getTranslations("product.header"),
        getTranslations("product.comments.seed"),
    ])

    const { product, relatedProducts, relatedArticles } = detail

    const initialComments: ProductComment[] = [
        {
            id: `${product.id}-c1`,
            authorName: tSeed("c1Author"),
            createdAt: tSeed("c1Date"),
            rating: 5,
            title: tSeed("c1Title"),
            body: tSeed("c1Body"),
            status: "approved",
            verifiedBuyer: true,
            helpfulCount: 14,
            adminReply: {
                authorName: tSeed("c1ReplyAuthor"),
                role: tSeed("c1ReplyRole"),
                repliedAt: tSeed("c1ReplyDate"),
                body: tSeed("c1ReplyBody"),
            },
        },
        {
            id: `${product.id}-c2`,
            authorName: tSeed("c2Author"),
            createdAt: tSeed("c2Date"),
            rating: 5,
            title: tSeed("c2Title"),
            body: tSeed("c2Body"),
            status: "approved",
            verifiedBuyer: true,
            helpfulCount: 9,
        },
        {
            id: `${product.id}-c3`,
            authorName: tSeed("c3Author"),
            createdAt: tSeed("c3Date"),
            rating: 4,
            title: tSeed("c3Title"),
            body: tSeed("c3Body"),
            status: "approved",
            verifiedBuyer: false,
            helpfulCount: 6,
            adminReply: {
                authorName: tSeed("c3ReplyAuthor"),
                role: tSeed("c3ReplyRole"),
                repliedAt: tSeed("c3ReplyDate"),
                body: tSeed("c3ReplyBody"),
            },
        },
    ]

    const shortDescription = tHeader("shortDescriptionTemplate", {
        subcategory: product.subcategoryTitle,
        brand: product.brandTitle,
        type: product.typeTitle,
    })

    const productJsonLd = {
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.title,
        sku: product.code,
        image: detail.gallery.map(item => item.src),
        description: shortDescription,
        category: product.categoryTitle,
        brand: {
            "@type": "Brand",
            name: product.brandTitle,
        },
        offers: {
            "@type": "Offer",
            priceCurrency: CURRENCY_CODES[locale],
            price: product.price,
            availability: product.inStock
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
            url: `/${locale}/product/${product.id}/`,
        },
        aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.rating,
            reviewCount: initialComments.length,
            bestRating: 5,
            worstRating: 1,
        },
        review: initialComments.map(comment => ({
            "@type": "Review",
            author: {
                "@type": "Person",
                name: comment.authorName,
            },
            name: comment.title,
            reviewBody: comment.body,
            reviewRating: {
                "@type": "Rating",
                ratingValue: comment.rating,
                bestRating: 5,
                worstRating: 1,
            },
        })),
    }

    const breadcrumbJsonLd = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
            { "@type": "ListItem", position: 1, name: tCommon("home"), item: `/${locale}/` },
            { "@type": "ListItem", position: 2, name: tCommon("products"), item: `/${locale}/products/` },
            {
                "@type": "ListItem",
                position: 3,
                name: product.categoryTitle,
                item: `/${locale}/products/?category=${product.categoryId}`,
            },
            { "@type": "ListItem", position: 4, name: product.title, item: `/${locale}/product/${product.id}/` },
        ],
    }

    return (
        <main data-category={product.categoryId}
              className="flex flex-col gap-y-3.5 pb-24 md:gap-y-4 md:pb-26 lg:gap-y-5 lg:pb-0"
        >
            <JsonLd data={[productJsonLd, breadcrumbJsonLd]} />

            <div className="glass bg-primary-10/60 px-3.5 py-2.5 min-[420px]:px-4 md:px-6 md:py-3">
                <Breadcrumb
                    items={[
                        { label: tCommon("products"), href: "/products/" },
                        { label: product.categoryTitle, href: `/products/?category=${product.categoryId}` },
                        { label: product.title },
                    ]}
                />
            </div>

            <ProductProvider key={product.id} detail={detail} locale={locale}>
                <section aria-label={product.title}
                         className="glass bg-primary-20/55 p-3.5 text-primary min-[420px]:p-4
                                    md:p-6 lg:p-7"
                >
                    <div className="grid grid-cols-1 gap-5 md:gap-6
                                    lg:grid-cols-[minmax(0,45%)_minmax(0,55%)]
                                    lg:items-start lg:gap-8"
                    >
                        <div className="min-w-0 lg:sticky lg:top-28">
                            <ProductGallery />
                        </div>

                        <div className="flex min-w-0 flex-col gap-y-4 md:gap-y-5">
                            <ProductHeaderInfo reviewCount={initialComments.length} />
                            <ProductQuickSpecs />
                            <ProductVariantSelector />
                            <ProductPurchasePanel />
                        </div>
                    </div>
                </section>

                <ProductInfoTabs />

                <ProductMobileBar />
            </ProductProvider>

            <ProductSimilarSlider
                products={relatedProducts}
                categoryId={product.categoryId}
                categoryTitle={product.categoryTitle}
            />

            <ProductCommentsSection
                productId={product.id}
                baseRating={product.rating}
                initialComments={initialComments}
            />

            <ProductArticlesSlider articles={relatedArticles} />
        </main>
    )
}
