import { CheckCircle } from "lucide-react";
import Link from "next/link";

export default function OrderConfirmedPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center">
      <CheckCircle size={56} className="text-success mx-auto mb-6" />
      <h1 className="text-3xl font-display font-medium text-ink mb-4">
        Order received!
      </h1>
      <p className="text-ink/75 mb-10 leading-relaxed">
        Thank you for your order. I&apos;ll reach out by email shortly to
        confirm the details and arrange payment and shipping.
      </p>
      <Link
        href="/gallery"
        className="inline-block bg-tealText text-white px-8 py-3 rounded-full font-medium hover:bg-tealDark transition-colors"
      >
        Continue Browsing
      </Link>
    </div>
  );
}
