import type { NextConfig } from "next"
import createNextIntlPlugin from "next-intl/plugin"

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts")

const nextConfig: NextConfig = {
    allowedDevOrigins: process.env.APSCO_DEV_HOST ? [process.env.APSCO_DEV_HOST] : [],
    output: "export",
    trailingSlash: true,
    images: { unoptimized: true },
    reactCompiler: true,
    turbopack: {
        rules: {
            "*.css": {
                loaders: ["@tailwindcss/turbopack"],
                as: "*.css",
            },
        },
    },
}

export default withNextIntl(nextConfig)