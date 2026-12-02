/** @type {import('next').NextConfig} */
const nextConfig = {
  // Images are pre-compressed WebP. Skip Vercel image optimisation entirely.
  images: { unoptimized: true },
  poweredByHeader: false,
  async headers() {
    return [
      {
        // Static product / brand images never change name-in-place: cache hard.
        source: "/:dir(products|hero|brand)/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }],
      },
      {
        // Keep the admin panel out of search engines (belt and braces with
        // the robots meta tag and robots.txt).
        source: "/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/admin",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
