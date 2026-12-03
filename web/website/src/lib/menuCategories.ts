export type MenuCategoryItem = {
    id: string,
    title: string,
    subtitle: string,
    href: string,
}

export type MenuCategory = {
    id: string,
    title: string,
    href: string,
    items: MenuCategoryItem[],
}

function createItems(categoryId: string, items: [string, string][]): MenuCategoryItem[] {
    return items.map(([title, subtitle], index) => ({
        id: `${categoryId}-${index + 1}`,
        title,
        subtitle,
        href: "/",
    }))
}

export const menuCategories: MenuCategory[] = [
    {
        id: "espresso-machines",
        title: "Espresso machines",
        href: "/",
        items: createItems("espresso-machines", [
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
        ]),
    },
    {
        id: "industrial-devices",
        title: "Industrial devices",
        href: "/",
        items: createItems("industrial-devices", [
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
        ]),
    },
    {
        id: "speakers",
        title: "Speakers",
        href: "/",
        items: createItems("speakers", [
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
        ]),
    },
    {
        id: "learning-kits",
        title: "Learning kits",
        href: "/",
        items: createItems("learning-kits", [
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
        ]),
    },
    {
        id: "medical-equipment",
        title: "Medical equipment",
        href: "/",
        items: createItems("medical-equipment", [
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
        ]),
    },
    {
        id: "electronic-boards",
        title: "Electronic boards",
        href: "/",
        items: createItems("electronic-boards", [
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
        ]),
    },
]
