import Hero from "../views/Hero";
import { pageMetadata } from "../lib/metadata";

export const metadata = pageMetadata({
  title: "Art by Claudia | Watercolor, Acrylic & Digital Art",
  description:
    "Original watercolor, acrylic, and digital paintings by Claudia, inspired by travel and nature. Browse the gallery and shop original art.",
  path: "/",
});
export default function HomePage() {
  return <Hero />;
}
