import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Ảnh khách sạn và điểm đến của LiteAPI; domain khác bị chặn
    remotePatterns: [new URL("https://static.cupid.travel/hotels/**")],
  },
  sassOptions: {
    quietDeps: true,                 
    silenceDeprecations: ["import"], 
  },
};
export default nextConfig;
