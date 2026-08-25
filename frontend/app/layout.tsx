import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { Toaster } from "react-hot-toast";
import ScrollToTop from "@/components/layout/ScrollToTop";

export const metadata: Metadata = {
  title: { default: "SAVERA - Smart Financial Tracker", template: "%s | SAVERA" },
  description: "Aplikasi manajemen keuangan cerdas untuk mahasiswa dan orang tua. Catat transaksi, atur budget, pantau tabungan secara real-time.",
  keywords: ["keuangan mahasiswa", "financial tracker", "budgeting", "savera", "catat pengeluaran", "manajemen keuangan"],
  authors: [{ name: "SAVERA Team" }],
  openGraph: {
    title: "SAVERA - Smart Financial Tracker",
    description: "Aplikasi manajemen keuangan cerdas untuk mahasiswa dan orang tua.",
    type: "website",
    locale: "id_ID",
    siteName: "SAVERA",
  },
  twitter: {
    card: "summary_large_image",
    title: "SAVERA - Smart Financial Tracker",
    description: "Aplikasi manajemen keuangan cerdas untuk mahasiswa dan orang tua.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#6F93A1",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        {/* Preconnect untuk Google Fonts — hanya 1 font (Plus Jakarta Sans) */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />

        {/* Preload font CSS agar tidak memblok render */}
        <link
          rel="preload"
          as="style"
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
        />
        {/* Actual stylesheet — hanya Plus Jakarta Sans, bukan DM Sans */}
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />

        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/favicon.svg" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="SAVERA" />
        <meta name="mobile-web-app-capable" content="yes" />
      </head>
      <body className="antialiased" suppressHydrationWarning>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange={false}
        >
          <ScrollToTop />
          {children}
          <Toaster
            position="top-center"
            toastOptions={{
              duration: 4000,
              className: "!rounded-2xl !text-sm !font-medium !shadow-card-lg",
              success: {
                iconTheme: { primary: "#6F93A1", secondary: "white" },
                style: { background: "white", color: "#111827", border: "1px solid #e2ecf0" },
              },
              error: {
                iconTheme: { primary: "#FF1717", secondary: "white" },
                style: { background: "white", color: "#111827", border: "1px solid #fee2e2" },
              },
              style: { background: "white", color: "#111827", border: "1px solid #e2ecf0", borderRadius: "16px", fontSize: "13px" },
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
