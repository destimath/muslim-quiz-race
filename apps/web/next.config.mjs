import withPWAInit from "@ducanh2912/next-pwa";

const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
  cacheOnFrontEndNav: true,
  aggressiveFrontEndNavCaching: true,
  reloadOnOnline: true,
  workboxOptions: {
    skipWaiting: true,
    clientsClaim: true,
    runtimeCaching: [
      {
        urlPattern: /^https:\/\/.*\/v1\/(worlds|shop|leaderboard).*/,
        handler: "NetworkFirst",
        options: {
          cacheName: "api-get",
          expiration: { maxEntries: 32, maxAgeSeconds: 3600 },
        },
      },
      {
        urlPattern: /\.(?:png|svg|webp|woff2)$/,
        handler: "CacheFirst",
        options: {
          cacheName: "static-assets",
          expiration: { maxEntries: 64, maxAgeSeconds: 30 * 86400 },
        },
      },
      {
        // backsound lives in public/noprecache (skipped at install),
        // cached here after the first play so it works offline too
        urlPattern: /\/noprecache\/audio\/.*\.mp3$/,
        handler: "CacheFirst",
        options: {
          cacheName: "audio",
          expiration: { maxEntries: 4, maxAgeSeconds: 90 * 86400 },
          rangeRequests: true,
        },
      },
    ],
  },
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@mqr/shared"],
  reactStrictMode: true,
};

export default withPWA(nextConfig);
