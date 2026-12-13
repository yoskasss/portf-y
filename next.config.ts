import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // The search function reads the news archive at request time.
  outputFileTracingIncludes: { "/api/news/search": ["./data/news/*.jsonl"] },
  async rewrites() {
    // Serve the standalone C guide at /c (file lives in public/c/index.html).
    return [{ source: "/c", destination: "/c/index.html" }];
  },
  async headers() {
    // Keep the unlisted page out of search engines.
    return [
      {
        source: "/c/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/c",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
