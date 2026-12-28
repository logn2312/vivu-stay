import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Ảnh khách sạn, điểm đến và ảnh phòng của LiteAPI; nơi khác bị chặn (SafeImage hiện ảnh gốc)
    remotePatterns: [new URL("https://static.cupid.travel/hotels/**"), new URL("https://static.cupid.travel/rooms-large-pictures/**")],
  },
  // Dashboard làm ở thẻ "Admin (2)". Tới lúc đó, /admin mở trang Người dùng (307, không lưu cache như 308)
  async redirects() {
    return [{ source: "/admin", destination: "/admin/users", permanent: false }];
  },
  sassOptions: {
    quietDeps: true,                 
    silenceDeprecations: ["import"], 
  },
};
export default nextConfig;
