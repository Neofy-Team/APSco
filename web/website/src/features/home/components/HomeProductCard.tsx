import Image from "next/image"
import { ArrowRight } from "lucide-react"
import BaseButton from "@/components/Ui/BaseButton"
import type { HomeProductCategory } from "@/lib/productCategories"

type HomeProductCardProps = {
    category: HomeProductCategory,
}

export default function HomeProductCard({ category }: HomeProductCardProps) {
    return (
        <li className="min-w-0">
            <div className="relative isolate flex aspect-[2.18/1] items-end justify-center">
                <span aria-hidden="true"
                      className="absolute inset-x-0 -bottom-1 -z-10 h-[32%] opacity-30
                                 bg-[radial-gradient(ellipse_at_50%_72%,var(--accent)_0%,var(--accent-shades-20)_33%,transparent_72%)]"
                />
                <div className={`relative flex-1 ${category.imageHeight}`}>
                    <Image
                        src={category.image}
                        alt={category.imageAlt}
                        fill
                        sizes="(min-width: 48rem) 25vw, (min-width: 30rem) 45vw, 85vw"
                        className="object-contain object-bottom"
                    />
                </div>
            </div>

            <BaseButton
                title={category.title}
                className="mt-1 flex min-h-9 w-full items-center gap-x-2 border-t
                           border-primary/10 px-1 pt-2 text-start text-xs leading-snug
                           font-bold md:min-h-10 md:gap-x-2.5 md:text-s"
                icon={
                    <>
                        <span aria-hidden="true"
                              className="order-first shrink-0 rounded-sm bg-accent px-[.55em] py-[.22em]
                                         text-[.8em] leading-none font-extrabold text-b"
                        >
                            {category.number}
                        </span>
                        <ArrowRight
                            aria-hidden="true"
                            className="ms-auto size-[1.15em] shrink-0 text-primary-80 rtl:rotate-180"
                        />
                    </>
                }
                disabled
            />
        </li>
    )
}
