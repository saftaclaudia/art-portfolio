import OrderConfirmedPage from "../../views/OrderConfirmedPage";
import { pageMetadata } from "../../lib/metadata";

export const metadata = pageMetadata({
  title: "Order received | Art by Claudia",
  path: "/order-confirmed",
  noindex: true,
});

export default function OrderConfirmed() {
  return <OrderConfirmedPage />;
}
