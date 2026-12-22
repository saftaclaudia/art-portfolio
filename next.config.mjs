// The .env file and the Vercel settings still use the VITE_ names from the
// Vite version of the site. They are copied to NEXT_PUBLIC_ names here, so
// main and this branch can share the same settings during the migration.
// Once it is merged: rename them to NEXT_PUBLIC_* and delete this block.
const PUBLIC_VARS = [
  "SUPABASE_URL",
  "SUPABASE_ANON_KEY",
  "EMAILJS_SERVICE_ID",
  "EMAILJS_TEMPLATE_ID",
  "EMAILJS_REPLY_TEMPLATE_ID",
  "EMAILJS_PUBLIC_KEY",
];

const env = {};
for (const name of PUBLIC_VARS) {
  const value =
    process.env[`NEXT_PUBLIC_${name}`] ?? process.env[`VITE_${name}`];
  if (value) env[`NEXT_PUBLIC_${name}`] = value;
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  env,
  // Stops Next.js from using the unrelated package-lock.json in the home folder
  turbopack: { root: import.meta.dirname },
};

export default nextConfig;
