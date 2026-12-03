import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Shared/Layout/Header";
import Footer from "@/components/Shared/Layout/Footer";
import "lenis/dist/lenis.css";
import SmoothScroll from "@/components/Shared/General/SmoothScroll";

export const metadata: Metadata = {
  title: "APSco",
  description: "website",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col gap-y-3 p-3 md:gap-y-4 md:p-5 lg:px-5">
        <SmoothScroll />
        <Header />
        <div className="flex-1">
          {children}
        </div>
        <Footer />
      </body>
    </html>
  );
}
