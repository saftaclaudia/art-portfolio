// Admin only: makes and uploads the thumbnails described in images.js
import { supabase } from "../supabaseClient";
import { THUMB_FOLDER, storagePath, thumbUrl } from "./images";

// 800 px covers the largest card on a high-resolution screen
const THUMB_SIZE = 800;
const THUMB_QUALITY = 0.8;

function loadImage(blob) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(blob);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not read the image"));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

// WebP is the smallest; browsers that can't write WebP fall back to JPEG.
// allowWebp = false forces JPEG.
export async function makeThumbnail(blob, allowWebp = true) {
  const img = await loadImage(blob);
  const scale = Math.min(1, THUMB_SIZE / Math.max(img.width, img.height));

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext("2d");

  let thumb = null;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  if (allowWebp) {
    const webp = await canvasToBlob(canvas, "image/webp", THUMB_QUALITY);
    if (webp?.type === "image/webp") thumb = webp;
  }

  if (!thumb) {
    // JPEG has no transparency: paint a white background first
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    thumb = await canvasToBlob(canvas, "image/jpeg", THUMB_QUALITY);
  }
  if (!thumb) throw new Error("Could not create the thumbnail");
  return thumb;
}

function upload(path, thumb) {
  // No "upsert": overwriting needs an extra read permission on storage, and
  // image names are unique anyway
  return supabase.storage.from("artworks").upload(path, thumb, {
    contentType: thumb.type,
    // Image names never change, so browsers may keep them for a year
    cacheControl: "31536000",
  });
}

// fileName: the image's name in the bucket, e.g. "sunset-123.jpg"
export async function uploadThumbnail(fileName, imageBlob) {
  const path = THUMB_FOLDER + fileName;
  let thumb = await makeThumbnail(imageBlob);
  let { error } = await upload(path, thumb);

  // The bucket may accept only some file types: try again as JPEG
  if (error && thumb.type === "image/webp" && !/exists/i.test(error.message)) {
    thumb = await makeThumbnail(imageBlob, false);
    ({ error } = await upload(path, thumb));
  }
  // Already there (e.g. made in another tab): nothing to do
  if (error && /exists/i.test(error.message)) return;
  if (error) throw error;
}

// Makes the thumbnails that don't exist yet, for images uploaded before
// thumbnails were added. onProgress(done, total) reports the progress.
export async function createMissingThumbnails(imageUrls, onProgress) {
  const urls = [...new Set(imageUrls)].filter((u) => storagePath(u));
  const result = { created: 0, existing: 0, failed: 0, lastError: "" };

  for (const [i, url] of urls.entries()) {
    onProgress?.(i, urls.length);
    try {
      const head = await fetch(thumbUrl(url), {
        method: "HEAD",
        cache: "no-store",
      });
      if (head.ok) {
        result.existing++;
        continue;
      }
      const res = await fetch(url);
      if (!res.ok) throw new Error(`image answered ${res.status}`);
      await uploadThumbnail(storagePath(url), await res.blob());
      result.created++;
    } catch (err) {
      console.error(url, err);
      result.failed++;
      result.lastError = err?.message || String(err);
    }
  }
  onProgress?.(urls.length, urls.length);
  return result;
}
