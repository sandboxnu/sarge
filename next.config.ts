import type { NextConfig } from 'next';

const base = process.env.NEXT_PUBLIC_CDN_BASE;

const nextConfig: NextConfig = {
  /* config options here */
  output: 'standalone',
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '*.public.blob.vercel-storage.com' },
      ...(base ? [{ protocol: 'https' as const, hostname: new URL(base).hostname }] : []),
    ],
  },
};

export default nextConfig;
