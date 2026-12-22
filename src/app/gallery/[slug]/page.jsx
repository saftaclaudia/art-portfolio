import ProductPage from "../../../views/ProductPage";
import { supabase } from "../../../supabaseClient";
import { pageMetadata } from "../../../lib/metadata";

// Link previews (Facebook, WhatsApp) read these tags without running
// JavaScript, so they are built on the server from the artwork's data.
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { data: artwork, error } = await supabase
    .from("artworks")
    .select("title, description, medium, image_url")
    .eq("slug", slug)
    .maybeSingle();

  // Connection problem: keep the site's default tags
  if (error) return {};

  if (!artwork) {
    return pageMetadata({
      title: "Artwork not found | Art by Claudia",
      path: `/gallery/${slug}`,
      noindex: true,
    });
  }

  const description = artwork.description
    ? artwork.description.replace(/\s+/g, " ").trim().slice(0, 155)
    : `${artwork.title} - original ${artwork.medium} artwork by Claudia`;

  return pageMetadata({
    title: `${artwork.title} | Art by Claudia`,
    description,
    path: `/gallery/${slug}`,
    image: artwork.image_url,
  });
}

export default function ArtworkPage() {
  return <ProductPage />;
}
