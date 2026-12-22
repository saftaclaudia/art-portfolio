import "../index.css";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Providers from "./providers";
import { Fraunces, Inter, Caveat } from "next/font/google";

// next/font downloads the fonts at build time and serves them from the site
// itself, so the text does not jump when the fonts arrive. The variable names
// are used by fontFamily in tailwind.config.js.
const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-fraunces",
});
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
});
const caveat = Caveat({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-caveat",
});

export const metadata = {
  metadataBase: new URL("https://claudiapopescuart.com"),
  title: "Art by Claudia | Watercolor & Digital Art",
  description: "Watercolor, ink and digital art by Claudia.",
  verification: { google: "I6Quw-9nyFw8oKguZUFQwAzfmM26-Rla0vannCelBRw" },
  icons: {
    icon: [
      { url: "/favicon.ico?v=4", sizes: "any" },
      { url: "/favicon-32x32.png?v=4", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png?v=4", sizes: "16x16", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png?v=4",
  },
  openGraph: {
    type: "website",
    siteName: "Art by Claudia",
    title: "Art by Claudia | Watercolor & Digital Art",
    description: "Watercolor, ink and digital art by Claudia.",
    url: "/",
    images: [{ url: "/og-image.jpg?v=2", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${inter.variable} ${caveat.variable}`}
    >
      <body>
        <Providers>
          <div className="min-h-screen flex flex-col bg-page">
            <Header />
            <main className="flex-grow">{children}</main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
