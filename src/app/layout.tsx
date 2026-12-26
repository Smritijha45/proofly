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
    "Turn your projects into structured engineering case studies, collect real client testimonials through secure links, and publish a credible proof-of-work profile.",
  openGraph: {
    title: "Proofly — Show the work. Not just the words.",
    description:
      "The proof-of-work platform for software developers, freelancers, and independent professionals.",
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
  themeColor: "#08090B",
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
      className={`${inter.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen bg-[#08090B] font-sans text-[#F5F6F8] antialiased">
        {children}
        <Toaster
          theme="dark"
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#15181E",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "#F5F6F8",
              borderRadius: "14px",
            },
          }}
        />
      </body>
    </html>
  );
}
