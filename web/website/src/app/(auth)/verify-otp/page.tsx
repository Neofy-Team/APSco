import type { Metadata } from "next"
import VerifyOtpPage from "@/features/auth/verify-otp/VerifyOtpPage"

export const metadata: Metadata = {
    title: "Verify Code | APSco",
    description: "Enter the verification code sent to your phone.",
}

export default function VerifyOtp() {
    return <VerifyOtpPage />
}
