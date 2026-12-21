export function normalizePhoneDigits(value: string) {
    return value
        .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 1776))
        .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 1632))
}

export function isValidPhone(value: string) {
    const cleaned = value.trim().replace(/[\s()-]/g, "")
    return /^\+?\d{7,15}$/.test(cleaned)
}
