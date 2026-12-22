import { Suspense } from "react";
import Contact from "../../views/Contact";
import { pageMetadata } from "../../lib/metadata";

export const metadata = pageMetadata({
  title: "Contact | Art by Claudia",
  description:
    "Get in touch with Claudia for questions, custom commissions, or inquiries about original artworks",
  path: "/contact",
});

// Contact reads ?type=commission from the address, which is only known in
// the browser; Next.js requires a Suspense boundary around that.
export default function ContactPage() {
  return (
    <Suspense>
      <Contact />
    </Suspense>
  );
}
