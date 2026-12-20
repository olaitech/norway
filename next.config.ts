import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Frame-Options", value: "DENY" },
      ],
    }];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "kamera.atlas.vegvesen.no",
        port: "",
        pathname: "/api/images/3000614_1",
      },
      {
        protocol: "https",
        hostname: "kamera.atlas.vegvesen.no",
        port: "",
        pathname: "/api/images/1800234_1",
      },
    ],
  },
};

export default nextConfig;
