import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Старі маршрути до URL-архітектури: подія тепер завжди в URL (/dashboard/events/[eventId]).
  async redirects() {
    return ["/dashboard", "/dashboard/guests", "/dashboard/settings"].map((source) => ({
      source,
      destination: "/dashboard/events",
      permanent: false,
    }));
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
