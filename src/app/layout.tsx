import type { Metadata, Viewport } from "next";
import { Host_Grotesk, Inter, Jomolhari } from "next/font/google";
import localFont from "next/font/local";
import { I18nProvider } from "@/lib/i18n/client";
import { DEFAULT_LANG } from "@/lib/i18n/messages";
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
/** Web view, left panel: "How to scan", the step numbers and the hero line (spec §3). Self-hosted at build. */
const hostGrotesk = Host_Grotesk({ variable: "--font-host-grotesk", subsets: ["latin"], weight: "600" });
/** The language switch's "རྫོང་ཁ" label, as in the design. Loads only when the label is on screen. */
const jomolhari = Jomolhari({ variable: "--font-jomolhari-face", subsets: ["tibetan"], weight: "400", preload: false });

/**
 * Noto Serif Tibetan (OFL), Tibetan-script subset, variable weight.
 * Tibetan glyphs sit small next to Inter, so scale them up — Latin text is
 * unaffected because the face only covers the Tibetan block. It downloads
 * only when Dzongkha text is on screen.
 */
const tibetan = localFont({
  src: "../fonts/noto-serif-tibetan.woff2",
  variable: "--font-tibetan",
  weight: "400 700",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    { prop: "unicode-range", value: "U+0F00-0FFF, U+200C-200D, U+25CC" },
    { prop: "size-adjust", value: "112%" },
  ],
});

export const metadata: Metadata = {
  title: "Bhutan NDI",
  description: "Verify your identity with the Bhutan NDI Wallet",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export const viewport: Viewport = {
  // Light and dark follow the device setting (globals.css).
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eef2f1" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1019" },
  ],
  colorScheme: "light dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // Font variables must live on <html>: Tailwind defines --font-sans on :root,
    // and it can only resolve var(--font-inter)/var(--font-tibetan) there.
    // lang is set again in the browser once the language is known (I18nProvider).
    // data-theme is set before hydration by THEME_INIT_SCRIPT when a theme was chosen.
    <html lang={DEFAULT_LANG} className={`${inter.variable} ${hostGrotesk.variable} ${jomolhari.variable} ${tibetan.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="antialiased">
        <I18nProvider>{children}</I18nProvider>
      </body>
    </html>
  );
}
