import type { NextConfig } from 'next';

const base = process.env.NEXT_PUBLIC_CDN_BASE;

const nextConfig: NextConfig = {
  /* config options here */
  output: 'standalone',
  images: base ? {
    remotePatterns: [{ protocol: 'https', hostname: new URL(base).hostname, }]
  }
    : {},
  // Docusaurus emits <route>/index.html; Next doesn't resolve index.html in public/ on its own.
  async rewrites() {
    return [
      { source: '/docs', destination: '/docs/index.html' },
      { source: '/docs/:path+', destination: '/docs/:path+/index.html' },
    ];
  },
};

export default nextConfig;
