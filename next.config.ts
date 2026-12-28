import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Ảnh khách sạn, điểm đến và ảnh phòng của LiteAPI; nơi khác bị chặn (SafeImage hiện ảnh gốc)
    remotePatterns: [new URL("https://static.cupid.travel/hotels/**"), new URL("https://static.cupid.travel/rooms-large-pictures/**")],
  },
  sassOptions: {
    quietDeps: true,                 
    silenceDeprecations: ["import"], 
  },
};
export default nextConfig;
