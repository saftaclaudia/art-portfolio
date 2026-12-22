"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "../supabaseClient";
import { uploadThumbnail } from "../utils/thumbnails";

const MEDIUMS = ["watercolor", "acrylic", "digital"];
const MAX_IMAGE_DIMENSION = 2000;
const IMAGE_QUALITY = 0.82;
const SKIP_RESIZE_SIZE = 500 * 1024;

function slugify(text) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

// Returns the base slug, or base-2, base-3... if another artwork already uses it
async function findFreeSlug(base, ownId) {
  let query = supabase.from("artworks").select("slug").like("slug", `${base}%`);
  if (ownId) query = query.neq("id", ownId);
  const { data, error } = await query;
  if (error) throw error;

  const taken = new Set((data ?? []).map((a) => a.slug));
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}

// The site falls back to the full image when a thumbnail is missing, so a
// failed thumbnail must not stop the save (the admin button can redo it)
async function tryUploadThumbnail(fileName, file) {
  try {
    await uploadThumbnail(fileName, file);
  } catch (err) {
    console.error("Thumbnail upload failed:", fileName, err);
  }
}

function resizeImageFile(file) {
  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const scale = Math.min(
        1,
        MAX_IMAGE_DIMENSION / Math.max(img.width, img.height),
      );

      if (scale === 1 && file.size <= SKIP_RESIZE_SIZE) {
        resolve(file);
        return;
      }

      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);

      const outputType = file.type === "image/png" ? "image/png" : "image/jpeg";
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          const newName =
            outputType === "image/jpeg"
              ? file.name.replace(/\.[^.]+$/, ".jpg")
              : file.name;
          resolve(new File([blob], newName, { type: outputType }));
        },
        outputType,
        outputType === "image/jpeg" ? IMAGE_QUALITY : undefined,
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}
export default function AdminArtworkForm() {
  const { id } = useParams(); //undefined= adding new, present = editig
  const router = useRouter();
  const isEditing = Boolean(id);

  const [form, setForm] = useState({
    title: "",
    description: "",
    details: "",
    medium: "watercolor",
    price: "",
    artist: "",
    in_stock: true,
    dimensions: "",
  });

  const [printOptions, setPrintOptions] = useState([]);

  const [imageFile, setImageFile] = useState(null);
  const [extraImageFiles, setExtraImageFiles] = useState([]);
  const [existingExtraImages, setExistingExtraImages] = useState([]);

  const [existingImageUrl, setExistingImageUrl] = useState("");
  // Kept as-is when editing, so links to the artwork keep working after a title change
  const [existingSlug, setExistingSlug] = useState("");
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    if (!isEditing) return;

    async function fetchArtwork() {
      const { data, error } = await supabase
        .from("artworks")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (!error && data) {
        setForm({
          title: data.title,
          description: data.description || "",
          details: data.details || "",
          medium: data.medium || "watercolor",
          price: data.price || "",
          artist: data.artist || "",
          in_stock: data.in_stock,
          dimensions: data.dimensions || "",
        });

        setPrintOptions(data.print_options || []);
        setExistingImageUrl(data.image_url || "");
        setExistingSlug(data.slug || "");
        setExistingExtraImages(data.images || []);
      } else {
        // Without the saved data, the form would overwrite the artwork with blanks
        setLoadError(
          error
            ? "Could not load this artwork. Please try again."
            : "Artwork not found.",
        );
      }
      setLoading(false);
    }

    fetchArtwork();
  }, [id, isEditing]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const handlePrintOptionChange = (index, field, value) => {
    const updated = [...printOptions];
    updated[index] = { ...updated[index], [field]: value };
    setPrintOptions(updated);
  };

  const addPrintOption = () => {
    if (printOptions.length >= 3) return;
    setPrintOptions([...printOptions, { size: "", price: "" }]);
  };

  const removePrintOption = (index) => {
    setPrintOptions(printOptions.filter((_, i) => i !== index));
  };

  const removeExistingExtraImage = (index) => {
    setExistingExtraImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    let imageUrl = existingImageUrl;

    if (!imageUrl && !imageFile) {
      setError("Please upload an image");
      setSaving(false);
      return;
    }

    if (imageFile) {
      const resizedFile = await resizeImageFile(imageFile);
      const fileExt = resizedFile.name.split(".").pop();
      const fileName = `${slugify(form.title)}-${Date.now()}.${fileExt}`;

      const { error: uploadedError } = await supabase.storage
        .from("artworks")
        .upload(fileName, resizedFile);

      if (uploadedError) {
        setError("Image upload failed:" + uploadedError.message);
        setSaving(false);
        return;
      }

      await tryUploadThumbnail(fileName, resizedFile);

      const { data: publicUrlData } = supabase.storage
        .from("artworks")
        .getPublicUrl(fileName);

      imageUrl = publicUrlData.publicUrl;
    }

    const newExtraImageUrls = [];
    const failedUploads = [];
    for (const file of extraImageFiles) {
      const resizedFile = await resizeImageFile(file);
      const fileExt = resizedFile.name.split(".").pop();
      const fileName = `${slugify(form.title)}-extra-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("artworks")
        .upload(fileName, resizedFile);

      if (!uploadError) {
        await tryUploadThumbnail(fileName, resizedFile);
        const { data: publicUrlData } = supabase.storage
          .from("artworks")
          .getPublicUrl(fileName);
        newExtraImageUrls.push(publicUrlData.publicUrl);
      } else {
        failedUploads.push(file.name);
      }
    }
    if (failedUploads.length > 0) {
      setError(
        `Could not upload: ${failedUploads.join(", ")}. Nothing was saved, please try again.`,
      );
      setSaving(false);
      return;
    }
    const finalImages = [...existingExtraImages, ...newExtraImageUrls];

    let slug = existingSlug;
    if (!slug) {
      try {
        slug = await findFreeSlug(slugify(form.title) || "artwork", id);
      } catch (err) {
        setError("Could not create the artwork link: " + err.message);
        setSaving(false);
        return;
      }
    }

    const payload = {
      title: form.title,
      description: form.description,
      details: form.details.trim() || null,
      medium: form.medium,
      price: form.price ? Number(form.price) : null,
      artist: form.artist,
      in_stock: form.in_stock,
      image_url: imageUrl,
      images: finalImages,
      slug,
      dimensions: form.dimensions,
      print_options: printOptions
        .filter((p) => p.size && p.price)
        .map((p) => ({ size: p.size, price: Number(p.price) })),
    };

    // .select() returns the saved row, so a save blocked by permissions
    // (which Supabase reports as "0 rows", not as an error) is caught too
    const { data: savedRows, error: saveError } = isEditing
      ? await supabase
          .from("artworks")
          .update(payload)
          .eq("id", id)
          .select("id")
      : await supabase.from("artworks").insert(payload).select("id");

    if (saveError || !savedRows?.length) {
      setError(
        saveError?.message ??
          "Nothing was saved. Check that you are logged in with the admin account.",
      );
      setSaving(false);
      return;
    }

    router.push("/admin");
  };

  if (loading) {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center text-ink/75">
        Loading...
      </div>
    );
  }
  if (loadError) {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center text-danger">
        {loadError}
      </div>
    );
  }
  return (
    <div className="max-w-lg mx-auto px-4 py-16">
      <h1 className="text-2xl font-display font-medium text-ink mb-8">
        {isEditing ? "Edit Artwork" : "Add New Artwork"}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          name="title"
          type="text"
          value={form.title}
          onChange={handleChange}
          placeholder="Title"
          required
          className="w-full rounded-xl border border-line bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal/50"
        />
        <div>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Description (the story behind the piece)"
            rows="4"
            className="w-full rounded-xl border border-line bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal/50"
          />
          <p className="mt-1 text-xs text-ink/50">
            Press Enter twice to start a new paragraph
          </p>
        </div>

        <div>
          <label htmlFor="details" className="block text-sm text-ink/75 mb-2">
            Details (optional, one per line)
          </label>
          <textarea
            id="details"
            name="details"
            value={form.details}
            onChange={handleChange}
            placeholder={"Created in Procreate\nBest printed up to 14 x 20 cm"}
            rows="3"
            className="w-full rounded-xl border border-line bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal/50"
          />
        </div>

        <select
          name="medium"
          value={form.medium}
          onChange={handleChange}
          className="w-full rounded-xl border border-line bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal/50"
        >
          {MEDIUMS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>

        <input
          name="price"
          type="number"
          value={form.price}
          onChange={handleChange}
          placeholder="Price (optional)"
          className="w-full rounded-xl border border-line bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal/50"
        />

        <input
          name="artist"
          type="text"
          value={form.artist}
          onChange={handleChange}
          placeholder="Artist (optional)"
          className="w-full rounded-xl border border-line bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal/50"
        />

        <input
          name="dimensions"
          type="text"
          value={form.dimensions}
          onChange={handleChange}
          placeholder="Size (e.g. 19 x 19 cm,  or 1640 x 2360 px for digital file)"
          className="w-full rounded-xl border border-line bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal/50"
        />
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm text-ink/75">
              Print options (up to 3){" "}
            </label>
            {printOptions.length < 3 && (
              <button
                type="button"
                onClick={addPrintOption}
                className="text-sm text-tealText hover:text-tealDark transition-colors"
              >
                + Add option
              </button>
            )}
          </div>
          {printOptions.map((option, index) => (
            <div key={index} className="flex gap-2 mb-2">
              <input
                type="text"
                value={option.size ?? ""}
                onChange={(e) =>
                  handlePrintOptionChange(index, "size", e.target.value)
                }
                placeholder="Size (e.g. A4)"
                className="flex-1 rounded-xl border border-line bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal/50"
              />
              <input
                type="number"
                value={option.price ?? ""}
                onChange={(e) =>
                  handlePrintOptionChange(index, "price", e.target.value)
                }
                placeholder="Price"
                className="w-28 rounded-xl border border-line bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal/50"
              />
              <button
                type="button"
                onClick={() => removePrintOption(index)}
                aria-label="Remove print option"
                className="text-ink/75 hover:text-danger transition-colors px-2"
              >
                {" "}
                x
              </button>
            </div>
          ))}
        </div>

        <label className="flex items-center gap-2 text-sm text-ink/75">
          <input
            name="in_stock"
            type="checkbox"
            checked={form.in_stock}
            onChange={handleChange}
          />
          In stock (available for purchase)
        </label>

        <div>
          <label className="block text-sm text-ink/75 mb-2">
            {isEditing ? "Replace image (optional)" : "Image"}
          </label>
          {existingImageUrl && !imageFile && (
            <img
              src={existingImageUrl}
              alt="Current"
              className="w-24 h-24 object-cover rounded-xl mb-2"
            />
          )}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImageFile(e.target.files[0])}
            required={!isEditing}
            className="w-full text-sm text-ink/75"
          />
        </div>

        <div>
          <label className="block text-sm text-ink/75 mb-2">
            Additional images (optional, unlimited)
          </label>
          {existingExtraImages.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {existingExtraImages.map((url, index) => (
                <div key={url} className="relative">
                  <img
                    src={url}
                    alt={`Extra ${index + 1}`}
                    className="w-16 h-16 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => removeExistingExtraImage(index)}
                    className="absolute -top-2 -right-2 w-5 h-5 bg-white rounded-full shadow text-danger text-sm flex items-center justify-center"
                    aria-label="Remove image"
                  >
                    x
                  </button>
                </div>
              ))}
            </div>
          )}

          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => setExtraImageFiles(Array.from(e.target.files))}
            className="w-full text-sm text-ink/75"
          />
          {extraImageFiles.length > 0 && (
            <p className="text-xs text-ink/50 mt-1">
              {extraImageFiles.length} new image(s) selected
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-tealText text-white px-8 py-3 rounded-full font-medium hover:bg-tealDark transition-colors disabled:opacity-60"
        >
          {saving ? "Saving..." : isEditing ? "Save Changes" : "Add Artwork"}
        </button>
        {error && <p className="text-danger text-sm text-center">{error}</p>}
      </form>
    </div>
  );
}
