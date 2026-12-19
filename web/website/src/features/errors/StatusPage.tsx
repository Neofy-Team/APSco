import Footer from "@/components/Shared/Layout/Footer"
import Header from "@/components/Shared/Layout/Header"
import ErrorPage from "./ErrorPage"
import { hasSiteLayout, type ErrorKind } from "./kinds"

export default function StatusPage({ kind }: { kind: ErrorKind }) {
    if (!hasSiteLayout(kind)) return <ErrorPage kind={kind} />

    return (
        <div className="flex min-h-dvh flex-col gap-y-3 bg-linear-to-br from-primary-10/85 via-primary-20/70
                        to-primary-30/50 p-3 md:gap-y-4 md:p-5">
            <Header />
            <ErrorPage kind={kind} />
            <Footer />
        </div>
    )
}
