import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      { source: "/api/:path*", destination: "http://127.0.0.1:8000/api/:path*" },
    ];
  },
  async redirects() {
    return [
      { source: "/answer-sheets", destination: "/admin/answer-sheets", permanent: false },
      { source: "/question-analytics", destination: "/admin/question-analytics", permanent: false },
      { source: "/certifications", destination: "/admin/certifications", permanent: false },
    ];
  },
};

export default nextConfig;
