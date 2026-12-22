import CartPage from "../../views/CartPage";
import { pageMetadata } from "../../lib/metadata";

export const metadata = pageMetadata({
  title: "Cart | Art by Claudia",
  path: "/cart",
  noindex: true,
});

export default function Cart() {
  return <CartPage />;
}
