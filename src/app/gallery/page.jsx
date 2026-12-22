import Gallery from "../../components/Gallery";
import { pageMetadata } from "../../lib/metadata";

export const metadata = pageMetadata({
  title: "Gallery | Art by Claudia",
  description:
    "Browse original watercolor, acrylic, and digital artworks - filterable by medium, with pricing",
  path: "/gallery",
});

export default function GalleryPage() {
  return <Gallery />;
}
