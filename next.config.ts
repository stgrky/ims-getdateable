import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io" }],
  },
  async redirects() {
    return [
      // Placeholder page from the starter kit that was briefly public.
      { source: "/services", destination: "/", permanent: true },
    ];
  },
};

export default nextConfig;
