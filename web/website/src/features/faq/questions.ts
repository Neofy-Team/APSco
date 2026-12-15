import { homeProductCategories } from "@/lib/productCategories"

export const questions = [
    {
        topic: "Products",
        question: "What does APSco make?",
        answer: `Our six product categories include ${new Intl.ListFormat("en").format(homeProductCategories.map(item => item.title.toLowerCase()))}.`,
        link: { title: "Explore our products", href: "/#our-products" },
    },
    {
        topic: "Products",
        question: "How can I check the specifications of a product?",
        answer: "Include the product name or model in your enquiry and tell us which details you need, such as dimensions, materials or compatibility.",
    },
    {
        topic: "Products",
        question: "Can I buy directly from APSco?",
        answer: "Yes. APSco supplies products directly. For availability and pricing, include the product, quantity and destination in your enquiry.",
    },
    {
        topic: "Our process",
        question: "How does an idea become a finished product?",
        answer: "We begin by identifying what the product needs to do. Design and manufacturing follow, then we review the finished product before sales and supply.",
        link: { title: "See our process", href: "/#our-process" },
    },
    {
        topic: "Our process",
        question: "When does product review take place?",
        answer: "Product review comes after manufacturing. It gives the team a chance to check the details of the finished design before supply.",
    },
    {
        topic: "Partnerships",
        question: "How can I introduce a partnership idea?",
        answer: "Tell us about your organization, the product area you’re interested in and what you’d like to work on together. Include a contact person for follow-up.",
    },
    {
        topic: "Partnerships",
        question: "What should I include in a bulk enquiry?",
        answer: "List the products and estimated quantities, the delivery destination and your preferred timeframe. Mention any specific packaging needs.",
    },
]
