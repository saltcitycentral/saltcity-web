import type { NextConfig } from "next";

/** The convention guide's own domain; it serves src/app/allabouttfc. */
const TFC_HOST = "allabouttfc.com";

const nextConfig: NextConfig = {
  images: {
    // Every quality value passed to next/image has to be listed here.
    qualities: [40, 68, 70, 72, 75, 78],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        pathname: '/**',
      },
    ],
  },
  // Short links to specific Next Steps forms. Each keeps its own URL in the
  // address bar and opens the matching form (see PATH_TO_FORM in next-steps).
  async rewrites() {
    // These run before the app's own pages, so allabouttfc.com/ can show the
    // convention guide instead of the church homepage.
    const beforeFiles = [
      { source: "/", has: [{ type: "host" as const, value: TFC_HOST }], destination: "/allabouttfc" },
    ];
    const afterFiles = [
      // Opens the homepage "First Time Here?" form directly.
      { source: "/new-here", destination: "/" },
      { source: "/thanksgiving", destination: "/next-steps" },
      { source: "/dedication", destination: "/next-steps" },
      { source: "/marriage", destination: "/next-steps" },
      { source: "/membership", destination: "/next-steps" },
      { source: "/discipleship", destination: "/next-steps" },
      { source: "/company", destination: "/next-steps" },
      { source: "/serve", destination: "/next-steps" },
      { source: "/prayer", destination: "/next-steps" },
      // The Faith Convention 2026 lives at /tfc
      { source: "/multiply", destination: "/tfc" },
    ];
    return { beforeFiles, afterFiles, fallback: [] };
  },

  async redirects() {
    return [
      // allabouttfc.com is the convention guide and nothing else: www goes to
      // the bare domain, and any church page asked for there goes to the church
      // site. Files the guide itself loads (/_next, /images, /fonts) stay.
      {
        source: "/:path*",
        has: [{ type: "host" as const, value: `www.${TFC_HOST}` }],
        destination: `https://${TFC_HOST}/:path*`,
        permanent: true,
      },
      { source: "/allabouttfc", has: [{ type: "host" as const, value: TFC_HOST }], destination: "/", permanent: true },
      // The short link to the registration form.
      { source: "/register", has: [{ type: "host" as const, value: TFC_HOST }], destination: "/#register", permanent: false },
      { source: "/feedback", has: [{ type: "host" as const, value: TFC_HOST }], destination: "/#feedback", permanent: false },
      {
        source: "/:path((?!_next/|_vercel/|images/|fonts/|api/tfc-register|api/tfc-feedback|favicon\\.ico|icon\\.png|apple-icon\\.png).+)",
        has: [{ type: "host" as const, value: TFC_HOST }],
        destination: "https://www.saltcitycentral.org/:path",
        permanent: false,
      },
      // The convention page moved to the short URL people are given.
      { source: "/the-faith-convention", destination: "/tfc", permanent: true },
    ];
  },
};

export default nextConfig;