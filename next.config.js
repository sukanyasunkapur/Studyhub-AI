/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ["papaparse", "pdf-parse"],
  },
};

module.exports = nextConfig;
