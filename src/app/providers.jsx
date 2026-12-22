"use client";
import { CartProvider } from "../context/CartProvider";
import { Analytics } from "@vercel/analytics/next";
import { domAnimation, LazyMotion } from "framer-motion";

export default function Providers({ children }) {
  return (
    <CartProvider>
      {/* Loads only the animation features the site uses */}
      <LazyMotion features={domAnimation} strict>
        {children}
      </LazyMotion>
      {/* Visit statistics (no cookies); admin pages are not counted */}
      <Analytics
        beforeSend={(event) =>
          new URL(event.url).pathname.startsWith("/admin") ? null : event
        }
      />
    </CartProvider>
  );
}
