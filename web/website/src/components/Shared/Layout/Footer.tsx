import Link from "next/link";
import Image from "next/image";
import { MessageCircleMore } from 'lucide-react';

export default function Footer() {

    const Columns = [
        {
            id: 1,
            title: "About APSco",
            links: [
                { id: 1, title: "About us", href: "/about-us" },
                { id: 2, title: "What we do", href: "/" },
                { id: 3, title: "Our process", href: "/" },
            ],
        },
        {
            id: 2,
            title: "Products",
            links: [
                { id: 1, title: "Medical products", href: "/" },
                { id: 2, title: "Espresso machine", href: "/" },
                { id: 3, title: "Learning kits", href: "/" },
                { id: 4, title: "More Products", href: "/" },
            ],
        },
    ]

    return (
        <div className="glass w-full p-4 bg-primary-10/60 md:p-5">
            <div
                className="grid grid-cols-2 gap-x-6 gap-y-8 p-2 border-b-2 border-primary-60
                           md:grid-cols-3 md:pb-8 lg:flex lg:justify-between lg:p-5"
            >

                <div
                    className="col-span-2 flex flex-col justify-center gap-y-1 md:col-span-3
                               lg:flex-1 lg:pe-5 lg:border-e-2 lg:border-primary-60"
                >

                    <div className="flex items-center gap-x-2">
                        <h1 className="font-extrabold text-d2xl">APSco</h1>
                        <span className="w-6 h-6 rounded-[.2rem] bg-accent-shades-10" />
                    </div>

                    <p>Think ahead. Build tomorrow</p>
                </div>

                {Columns.map(column => (
                    <div
                        key={column.id}
                        className="flex md:justify-center lg:flex-1 lg:px-5 lg:border-e-2 lg:border-primary-60"
                    >
                        <div className="flex flex-col gap-y-1">
                            <h3 className="font-bold">{column.title}</h3>

                            <div className="flex flex-col">
                                {column.links.map(link => (
                                    <Link href={link.href} key={link.id}>{link.title}</Link>
                                ))}
                            </div>
                        </div>
                    </div>
                ))}

                <div className="col-span-2 flex md:col-span-1 md:justify-center lg:flex-1 lg:ps-5">
                    <div className="flex flex-col">
                        <h3 className="font-bold">Contact</h3>

                        <p className="flex items-center gap-x-2">
                            Talk to the APSco team
                            <MessageCircleMore className="text-accent-shades-10" />
                        </p>
                    </div>
                </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 md:mt-3">
                <p className="font-bold whitespace-nowrap md:flex-1">
                    <span className="text-accent-shades-10">EN</span> / FA
                </p>

                <p className="order-last w-full text-center text-ds md:order-none md:w-auto md:text-dm">
                    APSco, All rights reserved.
                </p>

                <div className="flex shrink-0 items-center justify-end gap-x-2.5 md:flex-1 md:gap-x-3.5 lg:gap-x-5">
                    <Image
                        src="/icons/telegram.svg"
                        width={40}
                        height={40}
                        alt="telegram"
                        className="size-7 shrink-0 transition-transform duration-300 hover:scale-110
                                   md:size-8 lg:size-10"
                    />
                    <Image
                        src="/icons/instagram.svg"
                        width={40}
                        height={40}
                        alt="instagram"
                        className="size-7 shrink-0 transition-transform duration-300 hover:scale-110
                                   md:size-8 lg:size-10"
                    />
                    <Image
                        src="/icons/whatsapp.svg"
                        width={40}
                        height={40}
                        alt="whatsapp"
                        className="size-7 shrink-0 transition-transform duration-300 hover:scale-110
                                   md:size-8 lg:size-10"
                    />
                </div>
            </div>
        </div>
    )
}