// Builds the title, description and link-preview tags for one page.
// A page's openGraph replaces the one in layout.jsx entirely, so it is
// rebuilt here in full; otherwise the site name and image would be lost.
const SITE_NAME = "Art by Claudia";
const DEFAULT_IMAGE = { url: "/og-image.jpg?v=2", width: 1200, height: 630 };
export function pageMetadata({ title, description, path, image, noindex }) {
  return {
    title,
    description,
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title,
      description,
      url: path,
      images: [image ? { url: image } : DEFAULT_IMAGE],
    },
    ...(noindex && { robots: { index: false } }),
  };
}
