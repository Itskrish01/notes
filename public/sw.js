if (!self.define) {
  let e,
    s = {};
  const a = (a, c) => (
    (a = new URL(a + ".js", c).href),
    s[a] ||
      new Promise((s) => {
        if ("document" in self) {
          const e = document.createElement("script");
          (e.src = a), (e.onload = s), document.head.appendChild(e);
        } else (e = a), importScripts(a), s();
      }).then(() => {
        let e = s[a];
        if (!e) throw new Error(`Module ${a} didn’t register its module`);
        return e;
      })
  );
  self.define = (c, i) => {
    const n =
      e ||
      ("document" in self ? document.currentScript.src : "") ||
      location.href;
    if (s[n]) return;
    let t = {};
    const o = (e) => a(e, n),
      r = { module: { uri: n }, exports: t, require: o };
    s[n] = Promise.all(c.map((e) => r[e] || o(e))).then((e) => (i(...e), t));
  };
}
define(["./workbox-4754cb34"], function (e) {
  "use strict";
  importScripts(),
    self.skipWaiting(),
    e.clientsClaim(),
    e.precacheAndRoute(
      [
        {
          url: "/_next/app-build-manifest.json",
          revision: "eed747c43b7b230ea47ef13f5a78dd1c",
        },
        {
          url: "/_next/dynamic-css-manifest.json",
          revision: "d751713988987e9331980363e24189ce",
        },
        {
          url: "/_next/static/chunks/1684-6d13210ac09465e1.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/2108-ffb69f316776b943.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/3439-519d91bf2dfe7514.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/3455-9ce4685009d50e8f.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/3705-0c12742b67b58b35.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/3815-5bd7201e7729c741.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/3821-7286aa18273c64d1.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/4641-c9b7d2294fa69a9c.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/472.a3826d29d6854395.js",
          revision: "a3826d29d6854395",
        },
        {
          url: "/_next/static/chunks/4bd1b696-d2f4cc079b3547dd.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/54a60aa6-9ef7f0d1fbe67e57.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/5890-a7b66c65b9d6abac.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/6236-5ff4a02e62cab61f.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/6671-e47cbde1eb706815.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/6839-afccaa1fc23f6d8b.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/6874-23b66fabf94d9b25.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/70e0d97a-981485d9ed76de31.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/8933-b58995eaa3a3f14a.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/9100-4baa0675b968dc5f.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/9295-cc50dde41db57202.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/9341.3de5922501c09e3c.js",
          revision: "3de5922501c09e3c",
        },
        {
          url: "/_next/static/chunks/9344-a1c02ab11ed41840.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/app/_not-found/page-53b94cf98a2f2122.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/app/api/ai/route-a374b9569a50db33.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/app/api/auth/%5B...nextauth%5D/route-615be021e21d33c1.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/app/api/notes/%5Bid%5D/archive/route-375409190aa9928e.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/app/api/notes/%5Bid%5D/favorite/route-88ac4558b211703f.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/app/api/notes/%5Bid%5D/route-3c5f39c9ebe1c32c.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/app/api/notes/archived/route-c5d116234b91d147.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/app/api/notes/route-3cac1da272a10ec7.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/app/api/register/route-eeac59ac802b6081.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/app/api/tags/%5Bid%5D/route-8059bb8a490a9867.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/app/api/tags/route-ff7d2391fa1d64c8.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/app/api/user/delete/route-28989240b9a82e63.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/app/api/user/route-94f73e605fbadd9b.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/app/api/user/update/route-2b030ae2234522c9.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/app/dashboard/archived/page-96aab112d0950998.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/app/dashboard/favorites/page-8bbd42b4c71d359e.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/app/dashboard/layout-52228fe5e0590b31.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/app/dashboard/notes/%5Bid%5D/page-9bfbb8ed0fd65e3e.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/app/dashboard/notes/edit/%5Bid%5D/page-f9ea5749170062d9.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/app/dashboard/notes/new/page-29f5be30fbe1eced.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/app/dashboard/page-23a1b37fe1bcab65.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/app/dashboard/settings/page-d788026a7bf9599f.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/app/layout-7ba17923814d12b0.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/app/login/page-857aecf92cb0e0ce.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/app/offline/page-07a3602e6406b50c.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/app/page-c13dc8b388233858.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/app/register/page-ad0d16b2f5847a24.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/framework-fda66049c8bbcca5.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/main-4fb5aba73bfb774b.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/main-app-abb23b98faf479ce.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/pages/_app-5eef2bc2d7659273.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/pages/_error-7c851e5682ba33fe.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/chunks/polyfills-42372ed130431b0a.js",
          revision: "846118c33b2c0e922d7b3a7676f81f6f",
        },
        {
          url: "/_next/static/chunks/webpack-df736f9705977a14.js",
          revision: "z4Lq-SuTTW0aWIo1cR1GL",
        },
        {
          url: "/_next/static/css/804b4127c712e0d0.css",
          revision: "804b4127c712e0d0",
        },
        {
          url: "/_next/static/css/b3cbcd051438d1d5.css",
          revision: "b3cbcd051438d1d5",
        },
        {
          url: "/_next/static/media/26a46d62cd723877-s.woff2",
          revision: "befd9c0fdfa3d8a645d5f95717ed6420",
        },
        {
          url: "/_next/static/media/55c55f0601d81cf3-s.woff2",
          revision: "43828e14271c77b87e3ed582dbff9f74",
        },
        {
          url: "/_next/static/media/581909926a08bbc8-s.woff2",
          revision: "f0b86e7c24f455280b8df606b89af891",
        },
        {
          url: "/_next/static/media/6d93bde91c0c2823-s.woff2",
          revision: "621a07228c8ccbfd647918f1021b4868",
        },
        {
          url: "/_next/static/media/97e0cb1ae144a2a9-s.woff2",
          revision: "e360c61c5bd8d90639fd4503c829c2dc",
        },
        {
          url: "/_next/static/media/a34f9d1faa5f3315-s.p.woff2",
          revision: "d4fe31e6a2aebc06b8d6e558c9141119",
        },
        {
          url: "/_next/static/media/df0a9ae256c0569c-s.woff2",
          revision: "d54db44de5ccb18886ece2fda72bdfe0",
        },
        {
          url: "/_next/static/z4Lq-SuTTW0aWIo1cR1GL/_buildManifest.js",
          revision: "d0ec92fc523a1fb496f3f49fdc4ce091",
        },
        {
          url: "/_next/static/z4Lq-SuTTW0aWIo1cR1GL/_ssgManifest.js",
          revision: "b6652df95db52feb4daf4eca35380933",
        },
        { url: "/file.svg", revision: "d09f95206c3fa0bb9bd9fefabfd0ea71" },
        { url: "/globe.svg", revision: "2aaafa6a49b6563925fe440891e32717" },
        {
          url: "/icons/icon-192x192.png",
          revision: "7215ee9c7d9dc229d2921a40e899ec5f",
        },
        {
          url: "/icons/icon-384x384.png",
          revision: "a82fa8c680b7437c1ba5b490db2e8e53",
        },
        {
          url: "/icons/icon-512x512.png",
          revision: "91453eb797e58e4c341cc40d08eea8ae",
        },
        { url: "/manifest.json", revision: "e3a1a01ec829cdf5d9240208eb1cc477" },
        { url: "/next.svg", revision: "8e061864f388b47f33a1c3780831193e" },
        { url: "/vercel.svg", revision: "c0af2f507b369b085b35ef4bbe3bcf1e" },
        { url: "/window.svg", revision: "a2760511c65806022ad20adf74370ff3" },
      ],
      { ignoreURLParametersMatching: [] }
    ),
    e.cleanupOutdatedCaches(),
    e.registerRoute(
      "/",
      new e.NetworkFirst({
        cacheName: "start-url",
        plugins: [
          {
            cacheWillUpdate: async ({
              request: e,
              response: s,
              event: a,
              state: c,
            }) =>
              s && "opaqueredirect" === s.type
                ? new Response(s.body, {
                    status: 200,
                    statusText: "OK",
                    headers: s.headers,
                  })
                : s,
          },
        ],
      }),
      "GET"
    ),
    e.registerRoute(
      /^https:\/\/fonts\.(?:gstatic)\.com\/.*/i,
      new e.CacheFirst({
        cacheName: "google-fonts-webfonts",
        plugins: [
          new e.ExpirationPlugin({ maxEntries: 4, maxAgeSeconds: 31536e3 }),
        ],
      }),
      "GET"
    ),
    e.registerRoute(
      /^https:\/\/fonts\.(?:googleapis)\.com\/.*/i,
      new e.StaleWhileRevalidate({
        cacheName: "google-fonts-stylesheets",
        plugins: [
          new e.ExpirationPlugin({ maxEntries: 4, maxAgeSeconds: 604800 }),
        ],
      }),
      "GET"
    ),
    e.registerRoute(
      /\.(?:eot|otf|ttc|ttf|woff|woff2|font.css)$/i,
      new e.StaleWhileRevalidate({
        cacheName: "static-font-assets",
        plugins: [
          new e.ExpirationPlugin({ maxEntries: 4, maxAgeSeconds: 604800 }),
        ],
      }),
      "GET"
    ),
    e.registerRoute(
      /\.(?:jpg|jpeg|gif|png|svg|ico|webp)$/i,
      new e.StaleWhileRevalidate({
        cacheName: "static-image-assets",
        plugins: [
          new e.ExpirationPlugin({ maxEntries: 64, maxAgeSeconds: 86400 }),
        ],
      }),
      "GET"
    ),
    e.registerRoute(
      /\/_next\/image\?url=.+$/i,
      new e.StaleWhileRevalidate({
        cacheName: "next-image",
        plugins: [
          new e.ExpirationPlugin({ maxEntries: 64, maxAgeSeconds: 86400 }),
        ],
      }),
      "GET"
    ),
    e.registerRoute(
      /\.(?:mp3|wav|ogg)$/i,
      new e.CacheFirst({
        cacheName: "static-audio-assets",
        plugins: [
          new e.RangeRequestsPlugin(),
          new e.ExpirationPlugin({ maxEntries: 32, maxAgeSeconds: 86400 }),
        ],
      }),
      "GET"
    ),
    e.registerRoute(
      /\.(?:mp4)$/i,
      new e.CacheFirst({
        cacheName: "static-video-assets",
        plugins: [
          new e.RangeRequestsPlugin(),
          new e.ExpirationPlugin({ maxEntries: 32, maxAgeSeconds: 86400 }),
        ],
      }),
      "GET"
    ),
    e.registerRoute(
      /\.(?:js)$/i,
      new e.StaleWhileRevalidate({
        cacheName: "static-js-assets",
        plugins: [
          new e.ExpirationPlugin({ maxEntries: 32, maxAgeSeconds: 86400 }),
        ],
      }),
      "GET"
    ),
    e.registerRoute(
      /\.(?:css|less)$/i,
      new e.StaleWhileRevalidate({
        cacheName: "static-style-assets",
        plugins: [
          new e.ExpirationPlugin({ maxEntries: 32, maxAgeSeconds: 86400 }),
        ],
      }),
      "GET"
    ),
    e.registerRoute(
      /\/_next\/data\/.+\/.+\.json$/i,
      new e.StaleWhileRevalidate({
        cacheName: "next-data",
        plugins: [
          new e.ExpirationPlugin({ maxEntries: 32, maxAgeSeconds: 86400 }),
        ],
      }),
      "GET"
    ),
    e.registerRoute(
      /\.(?:json|xml|csv)$/i,
      new e.NetworkFirst({
        cacheName: "static-data-assets",
        plugins: [
          new e.ExpirationPlugin({ maxEntries: 32, maxAgeSeconds: 86400 }),
        ],
      }),
      "GET"
    ),
    e.registerRoute(
      ({ url: e }) => {
        if (!(self.origin === e.origin)) return !1;
        const s = e.pathname;
        return !s.startsWith("/api/auth/") && !!s.startsWith("/api/");
      },
      new e.NetworkFirst({
        cacheName: "apis",
        networkTimeoutSeconds: 10,
        plugins: [
          new e.ExpirationPlugin({ maxEntries: 16, maxAgeSeconds: 86400 }),
        ],
      }),
      "GET"
    ),
    e.registerRoute(
      ({ url: e }) => {
        if (!(self.origin === e.origin)) return !1;
        return !e.pathname.startsWith("/api/");
      },
      new e.NetworkFirst({
        cacheName: "others",
        networkTimeoutSeconds: 10,
        plugins: [
          new e.ExpirationPlugin({ maxEntries: 32, maxAgeSeconds: 86400 }),
        ],
      }),
      "GET"
    ),
    e.registerRoute(
      ({ url: e }) => !(self.origin === e.origin),
      new e.NetworkFirst({
        cacheName: "cross-origin",
        networkTimeoutSeconds: 10,
        plugins: [
          new e.ExpirationPlugin({ maxEntries: 32, maxAgeSeconds: 3600 }),
        ],
      }),
      "GET"
    );
});
