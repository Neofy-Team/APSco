import type { Metadata } from "next"
import LoginPage from "@/features/auth/login/LoginPage"

export const metadata: Metadata = {
    title: "Sign In | APSco",
    description: "Sign in or create your APSco account.",
}

export default function Login() {
    return <LoginPage />
}
