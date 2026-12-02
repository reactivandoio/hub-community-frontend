/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // Caminhos públicos antigos (pré-REA-101) ainda podem estar em e-mails, PWA instalados e links externos.
  async redirects() {
    const to = (source, destination) => ({ source, destination, permanent: true });
    return [
      to('/apple-touch-icon.png', '/apple-icon.png'),
      to('/apple-touch-icon-precomposed.png', '/apple-icon.png'),
      to('/icon-192x192.png', '/icons/icon-192.png'),
      to('/icon-512x512.png', '/icons/icon-512.png'),
      to('/images/logo-square.png', '/icons/icon-512.png'),
      to('/images/logo-horizontal-raw.png', '/brand/claro/hub-logo-horizontal-claro-2000.png'),
      to('/placeholder-logo.png', '/icons/icon-512.png'),
    ];
  },
};

export default nextConfig;
