import Commissions from "../../views/Commissions";
import { pageMetadata } from "../../lib/metadata";

export const metadata = pageMetadata({
  title: "Custom Commissions | Art by Claudia",
  description:
    "Commission a custom watercolor painting: portraits, places, pets and gifts. Learn how it works and request a quote.",
  path: "/commissions",
});

export default function CommissionsPage() {
  return <Commissions />;
}
