import { SITE_URL } from "../config";
import { supabase } from "../supabaseClient";

// Served at /sitemap.xml: the fixed pages plus one entry per artwork.
// Rebuilt at most once an hour, so a new artwork shows up without a deploy.
export const revalidate = 3600;

const STATIC_PAGES = [
  { path: "/", priority: 1.0 },
  { path: "/gallery", priority: 0.9 },
  { path: "/about", priority: 0.5 },
  { path: "/commissions", priority: 0.6 },
  { path: "/contact", priority: 0.5 },
];

export default async function sitemap() {
  // If Supabase can't be reached, the fixed pages are still listed
  const { data } = await supabase.from("artworks").select("slug");
  const slugs = (data ?? []).map((a) => a.slug).filter(Boolean);

  return [
    ...STATIC_PAGES,
    ...slugs.map((slug) => ({
      path: `/gallery/${encodeURIComponent(slug)}`,
      priority: 0.7,
    })),
  ].map((p) => ({ url: SITE_URL + p.path, priority: p.priority }));
}
