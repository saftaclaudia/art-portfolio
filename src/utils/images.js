// Small copies of the artwork images ("thumbnails") for the gallery cards,
// suggestions, cart and admin list. A full image is about 900 KB; its
// thumbnail (max 800 px) is about 60 KB, so the gallery loads much faster.
//
// Each image in the "artworks" bucket has its thumbnail at the same name
// inside "thumbs/":
//   .../artworks/sunset-123.jpg  ->  .../artworks/thumbs/sunset-123.jpg
// Thumbnails are made in the admin when an artwork is saved (see
// src/utils/thumbnails.js). If one is missing, <Thumb> shows the full image.

const BUCKET_PATH = "/storage/v1/object/public/artworks/";

export const THUMB_FOLDER = "thumbs/";

// Path of the image inside the bucket ("sunset-123.jpg"), or null for an
// image stored somewhere else
export function storagePath(url) {
  if (typeof url !== "string") return null;
  const i = url.indexOf(BUCKET_PATH);
  if (i === -1) return null;
  const path = url.slice(i + BUCKET_PATH.length).split("?")[0];
  return path && !path.startsWith(THUMB_FOLDER) ? path : null;
}

export function thumbUrl(url) {
  const path = storagePath(url);
  if (!path) return url;
  return url.replace(BUCKET_PATH + path, BUCKET_PATH + THUMB_FOLDER + path);
}
