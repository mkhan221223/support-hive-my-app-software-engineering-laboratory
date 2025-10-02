import type { NextConfig } from "next";

const supabaseHost = (() => {
  try {
    const url = process.env.SUPABASE_URL;
    return url ? new URL(url).hostname : undefined;
  } catch {
    return undefined;
  }
})();

const nextConfig: NextConfig = {
  images: {
    // Allow optimized images from Supabase Storage
    domains: supabaseHost ? [supabaseHost] : [],
    remotePatterns: supabaseHost
      ? [
        {
          protocol: "https",
          hostname: supabaseHost,
          pathname: "/storage/v1/object/**",
        },
      ]
      : [],
  },
};

export default nextConfig;
