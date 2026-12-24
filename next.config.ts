import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  sassOptions: {
    quietDeps: true,                 
    silenceDeprecations: ["import"], 
  },
};
export default nextConfig;
