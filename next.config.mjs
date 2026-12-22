/** @type {import('next').NextConfig} */
const nextConfig = {
  // Stops Next.js from using the unrelated package-lock.json in the home folder
  turbopack: { root: import.meta.dirname },
};

export default nextConfig;
