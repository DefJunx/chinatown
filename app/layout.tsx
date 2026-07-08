import type { Metadata } from "next";
import { Anton, Hanken_Grotesk, Ma_Shan_Zheng } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/contexts/CartContext";
import { Toaster } from "sonner";

const display = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
});
const body = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-body",
});
const brush = Ma_Shan_Zheng({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-brush",
});

export const metadata: Metadata = {
  title: "Ristorante Cinese - Ordina Online",
  description: "Ordina deliziosi piatti cinesi online",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="it"
      suppressHydrationWarning
      className={`${display.variable} ${body.variable} ${brush.variable}`}
    >
      <body className="bg-bg font-sans text-ink antialiased">
        <div className="grain-overlay" aria-hidden="true" />
        <CartProvider>{children}</CartProvider>
        <Toaster position="top-center" richColors theme="dark" />
      </body>
    </html>
  );
}
