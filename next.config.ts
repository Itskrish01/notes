import type { NextConfig } from "next";

const FIREBASE_AUTH_HOST = `https://${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim() || "notes-ai-11980"}.firebaseapp.com`;

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ hostname: "utfs.io" }, { hostname: "lh3.googleusercontent.com" }],
  },
  // Fonts read at runtime by the Open Graph image routes.
  outputFileTracingIncludes: {
    "/opengraph-image": ["./src/assets/fonts/**"],
    "/twitter-image": ["./src/assets/fonts/**"],
    "/n/[id]/opengraph-image": ["./src/assets/fonts/**"],
  },
  // Serve Firebase's auth handler from our own origin. When
  // NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN is set to this site's domain, Google
  // sign-in becomes same-origin and survives third-party storage blocking
  // (Safari, Brave, incognito). See README → "Google sign-in on your domain".
  async rewrites() {
    return [
      { source: "/__/auth/:path*", destination: `${FIREBASE_AUTH_HOST}/__/auth/:path*` },
      { source: "/__/firebase/:path*", destination: `${FIREBASE_AUTH_HOST}/__/firebase/:path*` },
    ];
  },
};

export default nextConfig;
