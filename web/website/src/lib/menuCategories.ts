export type MenuCategoryItem = {
    id: string,
    title: string,
    subtitle: string,
    href: string,
    image: string,
    imageAlt: string,
}

export type MenuCategory = {
    id: string,
    number: string,
    title: string,
    tagline: string,
    description: string,
    href: string,
    image: string,
    imageAlt: string,
    items: MenuCategoryItem[],
}

type PlaceholderImage = {
    src: string,
    label: string,
}

const categoryImages = {
    espresso: {
        src: "/images/home-category-espresso.webp",
        label: "brushed stainless-steel espresso machine",
    },
    industrial: {
        src: "/images/home-category-office.webp",
        label: "precision desktop engineering equipment",
    },
    speakers: {
        src: "/images/home-category-home.webp",
        label: "modern acoustic home equipment",
    },
    learning: {
        src: "/images/home-category-learning.webp",
        label: "modular STEM learning kit components",
    },
    robotics: {
        src: "/images/home-category-toys.webp",
        label: "modular mechanical construction kit",
    },
    medical: {
        src: "/images/home-category-medical.webp",
        label: "clinical vital-signs monitor unit",
    },
} satisfies Record<string, PlaceholderImage>

export const MEGA_MENU_PREVIEW_COUNT = 6

function createItems(
    categoryId: string,
    images: PlaceholderImage[],
    items: [string, string][]
): MenuCategoryItem[] {
    return items.map(([title, subtitle], index) => {
        const image = images[index % images.length]

        return {
            id: `${categoryId}-${index + 1}`,
            title,
            subtitle,
            href: "/",
            image: image.src,
            imageAlt: `${title} — ${image.label}`,
        }
    })
}

export const menuCategories: MenuCategory[] = [
    {
        id: "espresso-machines",
        number: "01",
        title: "Espresso machines",
        tagline: "Precision extraction systems",
        description: "Explore professional and home espresso equipment engineered for thermal stability, consistent pressure, and everyday barista craftsmanship.",
        href: "/categories/espresso-machines",
        image: categoryImages.espresso.src,
        imageAlt: "A brushed stainless-steel espresso machine",
        items: createItems(
            "espresso-machines",
            [categoryImages.espresso],
            [
                ["Single Boiler Espresso Machine", "Compact, 15 bar pump"],
                ["Dual Boiler Espresso Machine", "Brew and steam together"],
                ["Lever Espresso Machine", "Manual pressure profiling"],
                ["Semi-Automatic Espresso Machine", "Programmable shot volume"],
                ["Super-Automatic Espresso Machine", "Bean to cup in one touch"],
                ["Capsule Espresso Machine", "Fast and mess free"],
                ["Portable Espresso Maker", "Hand-powered, travel size"],
                ["Burr Coffee Grinder", "Stepless grind adjustment"],
                ["Milk Frother", "Hot and cold foam"],
                ["Barista Accessories Kit", "Tamper, pitcher and scale"],
                ["Commercial Rotary Espresso Unit", "Plumbed-in, volumetric dosing"],
                ["Precision Knock Box & Tamping Station", "Heavy-duty stainless steel"],
            ]
        ),
    },
    {
        id: "industrial-devices",
        number: "02",
        title: "Industrial devices",
        tagline: "Automation & control hardware",
        description: "Discover rugged industrial control, sensing, and power modules built for continuous factory operation and reliable system integration.",
        href: "/categories/industrial-devices",
        image: categoryImages.industrial.src,
        imageAlt: "Industrial control and desktop engineering hardware",
        items: createItems(
            "industrial-devices",
            [categoryImages.industrial, categoryImages.medical],
            [
                ["Programmable Logic Controller", "24 I/O, Modbus ready"],
                ["Variable Frequency Drive", "0.75 to 15 kW"],
                ["Industrial HMI Touch Panel", "10.1 inch, IP65 front"],
                ["Proximity Sensor", "Inductive, M18 body"],
                ["Servo Motor and Driver", "Closed-loop motion kit"],
                ["Industrial Ethernet Switch", "8 ports, DIN rail mount"],
                ["Solid State Relay", "40 A, heat sink included"],
                ["Switching Power Supply", "24 V DC, 10 A"],
                ["Temperature Controller", "PID, dual output"],
                ["Rotary Encoder", "1024 pulses per revolution"],
                ["Safety Light Curtain", "Fast optical machine guarding"],
                ["DIN Rail Circuit Breaker", "Overload and short-circuit protection"],
            ]
        ),
    },
    {
        id: "speakers",
        number: "03",
        title: "Speakers",
        tagline: "Acoustic systems & studio monitors",
        description: "Browse portable, architectural, and studio-grade speaker systems tuned for clear vocal presence, balanced staging, and deep low-end response.",
        href: "/categories/speakers",
        image: categoryImages.speakers.src,
        imageAlt: "Modern acoustic speaker and home audio series",
        items: createItems(
            "speakers",
            [categoryImages.speakers, categoryImages.industrial],
            [
                ["Portable Bluetooth Speaker", "20 hours playtime"],
                ["Bookshelf Speaker Pair", "Two-way passive design"],
                ["Floorstanding Tower Speaker", "Deep, extended bass"],
                ["Powered Studio Monitor", "5 inch, bi-amplified"],
                ["Soundbar with Subwoofer", "2.1 channel, HDMI ARC"],
                ["Smart Wi-Fi Speaker", "Multi-room streaming"],
                ["Outdoor Waterproof Speaker", "IPX7 rated"],
                ["Ceiling In-Wall Speaker", "Flush mount, 6.5 inch"],
                ["Subwoofer 10 inch", "Front-firing, 300 W"],
                ["PA Speaker System", "Portable with mixer"],
                ["Desktop Nearfield Monitor", "Compact aluminum enclosure"],
                ["Acoustic Line Array Column", "Wide horizontal dispersion"],
            ]
        ),
    },
    {
        id: "learning-kits",
        number: "04",
        title: "Learning kits",
        tagline: "Hands-on STEM & robotics sets",
        description: "Build, code, and experiment with structured educational kits designed to turn electronics, mechanics, and robotics concepts into real projects.",
        href: "/categories/learning-kits",
        image: categoryImages.learning.src,
        imageAlt: "A learning kit with perforated wooden pieces and a storage case",
        items: createItems(
            "learning-kits",
            [categoryImages.learning, categoryImages.robotics],
            [
                ["Beginner Electronics Kit", "Breadboard and 60 parts"],
                ["Arduino Starter Kit", "15 guided projects"],
                ["Robotics Building Kit", "Wheels, motors and chassis"],
                ["Solar Energy Science Kit", "Learn clean power basics"],
                ["Wooden Mechanics Kit", "Gears, levers and pulleys"],
                ["Chemistry Experiment Kit", "Safe classroom reagents"],
                ["Coding Robot for Kids", "Screen-free programming"],
                ["Microscope Discovery Set", "40x to 1000x zoom"],
                ["Smart Home Learning Kit", "Sensors and relays"],
                ["3D Puzzle Engineering Kit", "Build, test, improve"],
                ["Robotic Arm Assembly Kit", "4-axis servo motion control"],
                ["IoT Weather Station Lab", "Cloud telemetry and sensors"],
            ]
        ),
    },
    {
        id: "medical-equipment",
        number: "05",
        title: "Medical equipment",
        tagline: "Clinical monitoring & diagnostics",
        description: "Dependable diagnostic instruments and patient-care devices designed for fast readings, ergonomic handling, and clinical accuracy.",
        href: "/categories/medical-equipment",
        image: categoryImages.medical.src,
        imageAlt: "A patient monitor displaying a green waveform",
        items: createItems(
            "medical-equipment",
            [categoryImages.medical],
            [
                ["Patient Monitor", "ECG, SpO2 and NIBP"],
                ["Digital Blood Pressure Monitor", "Upper arm, memory for 2 users"],
                ["Pulse Oximeter", "OLED display, fast reading"],
                ["Infrared Thermometer", "Non-contact, 1 second"],
                ["Portable Nebulizer", "Quiet compressor unit"],
                ["Digital Stethoscope", "Noise-reducing audio"],
                ["Ultrasound Scanner", "Handheld, wireless probe"],
                ["Electric Examination Bed", "Height adjustable"],
                ["Glucose Meter Kit", "Strips and lancets included"],
                ["Surgical Light", "LED, shadow-free"],
                ["12-Channel ECG Recorder", "High-resolution thermal print"],
                ["Infusion Syringe Pump", "Micro-flow clinical dosing"],
            ]
        ),
    },
    {
        id: "electronic-boards",
        number: "06",
        title: "Electronic boards",
        tagline: "Development & embedded modules",
        description: "Rapidly prototype and deploy embedded hardware with microcontroller boards, wireless modules, motor drivers, and power-management circuits.",
        href: "/categories/electronic-boards",
        image: categoryImages.robotics.src,
        imageAlt: "Embedded electronics and modular hardware assembly",
        items: createItems(
            "electronic-boards",
            [categoryImages.learning, categoryImages.robotics],
            [
                ["Arduino Uno Board", "ATmega328P, USB-C"],
                ["ESP32 Development Board", "Wi-Fi and Bluetooth LE"],
                ["Raspberry Pi Compatible Board", "Quad-core, 4 GB RAM"],
                ["STM32 Nucleo Board", "ARM Cortex-M4"],
                ["Relay Control Board", "8 channels, optocoupled"],
                ["Motor Driver Board", "Dual H-bridge, 3 A"],
                ["Sensor Breakout Board", "Temperature and humidity"],
                ["LoRa Communication Board", "Long range, 868 MHz"],
                ["Power Management Board", "Buck converter, 5 V output"],
                ["Prototyping Perfboard Set", "Double-sided, 20 pieces"],
                ["CAN Bus Transceiver Module", "High-speed industrial comms"],
                ["FPGA Starter Development Board", "Programmable logic I/O"],
            ]
        ),
    },
]

export function getMenuCategoryBySlug(slug: string): MenuCategory | undefined {
    return menuCategories.find(category => category.id === slug)
}
