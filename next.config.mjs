/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [360, 420, 640, 750, 828, 1080, 1200],
    imageSizes: [16, 32, 48, 64, 96, 128, 160, 256, 320],
  },
  experimental: {
    serverComponentsExternalPackages: ['@kuntay/swisseph', 'swisseph', 'sweph-wasm'],
  },
};

export default nextConfig;
