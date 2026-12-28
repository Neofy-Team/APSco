import Image from "next/image"
import { ArrowRight } from "lucide-react"
import { Link } from "@/i18n/navigation"
import type { MenuCategory } from "@/lib/menuCategories"

type HomeProductCardProps = {
    category: MenuCategory,
}

export default function HomeProductCard({ category }: HomeProductCardProps) {
    return (
        <li className="group relative min-w-0">
            <div className="relative isolate flex aspect-[2.18/1] items-end justify-center">
                <span aria-hidden="true"
                      className="absolute inset-x-0 -bottom-1 -z-10 h-[32%] opacity-30
                                 bg-[radial-gradient(ellipse_at_50%_72%,var(--accent)_0%,var(--accent-shades-20)_33%,transparent_72%)]"
                />
                <div className="relative h-full flex-1 motion-safe:transition-transform motion-safe:group-hover:scale-105">
                    <Image
                        src={category.image}
                        alt={category.imageAlt}
                        fill
                        sizes="(min-width: 48rem) 25vw, (min-width: 30rem) 45vw, 85vw"
                        className="object-contain object-bottom"
                    />
                </div>
            </div>

            <Link
                href={category.href}
                className="mt-1 flex min-h-11 w-full items-center gap-x-2 border-t border-primary/10
                           px-1 pt-2 text-start text-xs leading-snug font-bold transition-colors
                           after:absolute after:inset-0 hover:text-accent focus-visible:text-accent
                           md:gap-x-2.5 md:text-s"
            >
                <span aria-hidden="true"
                      className="shrink-0 rounded-sm bg-accent px-[.55em] py-[.22em]
                                 text-[.8em] leading-none font-extrabold text-b"
                >
                    {category.number}
                </span>
                {category.title}
                <ArrowRight
                    aria-hidden="true"
                    className="ms-auto size-[1.15em] shrink-0 text-primary-80 group-hover:text-accent rtl:rotate-180"
                />
            </Link>
        </li>
    )
}
