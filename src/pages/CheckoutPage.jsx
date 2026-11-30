import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { sendEmail } from "../utils/email";
import { useCart } from "../context/useCart";
import { euro, formatPrice } from "../utils/price";
import { Helmet } from "react-helmet-async";
import { TOO_FAST_MESSAGE, useSpamGuard } from "../utils/useSpamGuard";
import SpamTrap from "../components/SpamTrap";

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart();
  const hasFraming = items.some((item) => item.framed);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
    country: "",
    notes: "",
  });

  const [sending, setSending] = useState(false);
  const [error, setError] = useState(false);
  const { trapProps, checkSpam } = useSpamGuard();
  const [notice, setNotice] = useState("");

  const handleChanges = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    setNotice("");
    const spam = checkSpam();
    if (spam === "too-fast") {
      setNotice(TOO_FAST_MESSAGE);
      return;
    }
    // Spam bot: show the confirmation without sending anything
    if (spam === "spam") {
      navigate("/order-confirmed");
      return;
    }

    setSending(true);
    setError(false);

    const orderLines = items
      .map((item) => {
        const qty = item.quantity || 1;
        const variant = item.variantLabel ? ` — ${item.variantLabel}` : "";
        const line = `- ${item.title}${variant} (${item.medium}) | ${formatPrice(item.price)} x ${qty}`;
        // No line total for an item without a price: it would read "€0"
        return Number(item.price) > 0
          ? `${line} = ${euro(Number(item.price) * qty)}`
          : line;
      })
      .join("\n");

    const extras = `shipping${hasFraming ? " and framing" : ""}`;
    const address = [
      form.name,
      form.address,
      `${form.postalCode} ${form.city}`,
      form.country,
    ];
    const notes = form.notes.trim() || "(none)";

    // For Claudia: everything needed to prepare the order
    const message = [
      `NEW ORDER from ${form.name}`,
      "",
      "ITEMS",
      orderLines,
      "",
      `Items total: ${euro(total)} (${extras} not included)`,
      "",
      "SHIP TO",
      ...address,
      `Phone: ${form.phone}`,
      `Email: ${form.email}`,
      "",
      "NOTES",
      notes,
    ].join("\n");

    // For the buyer: the confirmation email (EmailJS auto-reply template)
    const orderSummary = [
      "YOUR ORDER",
      orderLines,
      "",
      `Items total: ${euro(total)}`,
      `The ${extras} cost is not included yet: I'll email you the exact total before you pay.`,
      "",
      "SHIPPING TO",
      ...address,
      "",
      "YOUR NOTES",
      notes,
    ].join("\n");

    sendEmail({
      name: form.name,
      email: form.email,
      subject: `NEW ORDER from ${form.name}`,
      message,
      replySubject: `Thank you for your order, ${form.name}!`,
      replyLines: [
        "Thank you for your order! I've received it and will get back to you within 1–2 days to confirm availability and the final total, including shipping.",
        "",
        orderSummary,
        "",
        "You don't need to pay anything yet: I'll email you the exact total and the payment details first.",
        "",
        "If you have any questions, just reply to this email.",
      ],
    })
      .then(() => {
        clearCart();
        navigate("/order-confirmed");
      })
      .catch((err) => {
        console.error(err);
        setError(err);
      })
      .finally(() => setSending(false));
  };
  const head = (
    <Helmet>
      <title>Checkout | Art by Claudia</title>
      <meta name="robots" content="noindex" />
    </Helmet>
  );

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        {head}
        <h2 className="text-2xl font-display text-ink mb-3">
          Your cart is empty
        </h2>
        <p className="text-ink/75">Add something from the gallery first.</p>
      </div>
    );
  }

  return (
    <section className="max-w-2xl mx-auto px-4 py-16">
      {head}
      <h1 className="text-3xl md:text-4xl font-display font-medium text-ink mb-3 text-center">
        Checkout
      </h1>

      <p className="text-ink/75 text-center mb-1">
        Items total:{" "}
        <span className="text-coralText font-semibold">{euro(total)}</span>
      </p>
      <p className="text-sm text-ink/75 text-center mb-10">
        {hasFraming
          ? "Shipping and framing are not included."
          : "Shipping is not included."}
        {" "}I&apos;ll confirm the exact cost by email before you pay.
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">
        <SpamTrap {...trapProps} />
        <input
          name="name"
          type="text"
          value={form.name}
          onChange={handleChanges}
          placeholder="Full name"
          aria-label="Full name"
          autoComplete="name"
          required
          className="w-full rounded-xl border border-blush bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal/50"
        />
        <input
          name="email"
          type="email"
          value={form.email}
          onChange={handleChanges}
          placeholder="Email"
          aria-label="Email"
          autoComplete="email"
          required
          className="w-full rounded-xl border border-blush bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal/50"
        />
        <input
          name="phone"
          type="tel"
          value={form.phone}
          onChange={handleChanges}
          placeholder="Phone number"
          aria-label="Phone number"
          autoComplete="tel"
          required
          className="w-full rounded-xl border border-blush bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal/50"
        />
        <input
          name="address"
          type="text"
          value={form.address}
          onChange={handleChanges}
          placeholder="Street address"
          aria-label="Street address"
          autoComplete="street-address"
          required
          className="w-full rounded-xl border border-blush bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal/50"
        />
        <div className="flex gap-4">
          <input
            name="city"
            type="text"
            value={form.city}
            onChange={handleChanges}
            placeholder="City"
            aria-label="City"
            autoComplete="address-level2"
            required
            className="w-full rounded-xl border border-blush bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal/50"
          />
          <input
            name="postalCode"
            type="text"
            value={form.postalCode}
            onChange={handleChanges}
            placeholder="Postal code"
            aria-label="Postal code"
            autoComplete="postal-code"
            required
            className="w-full rounded-xl border border-blush bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal/50"
          />
        </div>

        <input
          name="country"
          type="text"
          value={form.country}
          onChange={handleChanges}
          placeholder="Country"
          aria-label="Country"
          autoComplete="country-name"
          required
          className="w-full rounded-xl border border-blush bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal/50"
        />
        <div>
          <label htmlFor="notes" className="block text-sm text-ink/75 mb-2">
            Notes (optional)
          </label>
          <textarea
            id="notes"
            name="notes"
            rows="3"
            maxLength={500}
            value={form.notes}
            onChange={handleChanges}
            placeholder="Framing, signature, gift message, questions…"
            className="w-full rounded-xl border border-blush bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal/50"
          />
        </div>

        <button
          type="submit"
          disabled={sending}
          className="w-full bg-tealText text-white px-8 py-3.5 rounded-full font-medium hover:bg-tealDark transition-colors disabled:opacity-60"
        >
          {sending ? "Placing order..." : "Place Order"}
        </button>
        {notice && (
          <p className="text-ink/75 text-sm text-center">{notice}</p>
        )}
        {error && (
          <p className="text-clay text-sm text-center">
            Something went wrong. Please try again.
          </p>
        )}
      </form>
    </section>
  );
}
