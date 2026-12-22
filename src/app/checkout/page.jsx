import CheckoutPage from "../../views/CheckoutPage";
import { pageMetadata } from "../../lib/metadata";

export const metadata = pageMetadata({
  title: "Checkout | Art by Claudia",
  path: "/checkout",
  noindex: true,
});

export default function Checkout() {
  return <CheckoutPage />;
}
