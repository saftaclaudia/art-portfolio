import About from "../../views/About";
import { pageMetadata } from "../../lib/metadata";

export const metadata = pageMetadata({
  title: "About | Art by Claudia",
  description:
    "Meet Claudia, a watercolor and digital artist inspired by travel, nature and color. Learn about her artistic journey",
  path: "/about",
});

export default function AboutPage() {
  return <About />;
}
