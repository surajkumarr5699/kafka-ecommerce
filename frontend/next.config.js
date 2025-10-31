/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_ORDER_SERVICE_URL: process.env.NEXT_PUBLIC_ORDER_SERVICE_URL || 'http://localhost:3001',
    NEXT_PUBLIC_STOCK_SERVICE_URL: process.env.NEXT_PUBLIC_STOCK_SERVICE_URL || 'http://localhost:3003',
  },
}

module.exports = nextConfig
