import type { Metadata, Viewport } from "next";
import { Inter, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "Proofly — Show the work. Not just the words.",
    template: "%s · Proofly",
  },
  description:
    "Turn finished projects into structured case studies, collect client-approved testimonials, and publish a clear proof-of-work page.",
  openGraph: {
    title: "Proofly — Show the work. Not just the words.",
    description:
      "Structured project case studies and client-backed proof of work for developers and freelancers.",
    type: "website",
    siteName: "Proofly",
  },
  twitter: {
    card: "summary_large_image",
    title: "Proofly — Show the work. Not just the words.",
    description:
      "Structured project case studies and client-backed proof of work.",
  },
};

export const viewport: Viewport = {
  themeColor: "#07080A",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen bg-[#07080A] font-sans text-[#ECEEF2] antialiased">
        {children}
        <Toaster
          theme="dark"
          position="bottom-right"
          toastOptions={{
            style: {
              background: "rgba(18, 20, 26, 0.88)",
              backdropFilter: "blur(12px)",
              WebkitBackdropFilter: "blur(12px)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "#ECEEF2",
              borderRadius: "10px",
              fontSize: "13px",
              boxShadow: "0 18px 40px -20px rgba(0,0,0,0.85)",
            },
          }}
        />
      </body>
    </html>
  );
}
