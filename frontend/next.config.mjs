/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  async rewrites() {
    return [
      { source: '/api/:path*', destination: process.env.NODE_ENV === 'production' ? 'http://backend:4000/api/:path*' : 'http://localhost:4000/api/:path*' }
    ];
  }
};
export default nextConfig;
