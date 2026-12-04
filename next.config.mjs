/** @type {import('next').NextConfig} */
const nextConfig = {
  // Next 14's embedded lint runner passes removed options to ESLint 10.
  // The standalone `npm run lint` script is the supported lint gate.
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
