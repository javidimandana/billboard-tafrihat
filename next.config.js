const withPWA = require('next-pwa')({
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === 'development',
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'export',
  images: { unoptimized: true },
  basePath: process.env.NODE_ENV === 'production' ? '/billboard-tafrihat' : '',
  assetPrefix: process.env.NODE_ENV === 'production' ? '/billboard-tafrihat/' : '',
};

module.exports = withPWA(nextConfig);
