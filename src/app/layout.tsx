import "./globals.css";
import { Inter } from "next/font/google";
import { NextAuthProvider } from "@/providers/auth-provider";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme/theme-provider";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Notes App",
  description: "A modern note-taking application",
};

export const viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="application-name" content="Notes AI" />
        <meta
          name="description"
          content="Elevate your note-taking experience with powerful AI features. Organize, transform, and enhance your notes like never before."
        />
        <meta name="format-detection" content="telephone=no" />
        <meta name="theme-color" content="#000000" />

        <link rel="apple-touch-icon" href="/icons/icon.png" />
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href="/icons/icon.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="16x16"
          href="/icons/icon.png"
        />
        <link rel="shortcut icon" href="/icons/icon.png" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content="https://n0tez.vercel.app" />
        <meta name="twitter:title" content="Notes AI" />
        <meta
          name="twitter:description"
          content="Elevate your note-taking experience with powerful AI features. Organize, transform, and enhance your notes like never before."
        />
        <meta name="twitter:image" content="/meta-image.png" />

        <meta property="og:type" content="website" />
        <meta property="og:title" content="Notes AI" />
        <meta
          property="og:description"
          content="Elevate your note-taking experience with powerful AI features. Organize, transform, and enhance your notes like never before."
        />
        <meta property="og:site_name" content="Notes AI" />
        <meta property="og:url" content="https://n0tez.vercel.app" />
        <meta property="og:image" content="/meta-image.png" />

        <meta
          name="viewport"
          content="minimum-scale=1, initial-scale=1, width=device-width, shrink-to-fit=no, viewport-fit=cover"
        />

        {/* MathJax for rendering mathematical expressions */}
        <script
          id="MathJax-script"
          async
          src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js"
        ></script>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.MathJax = {
                tex: {
                  inlineMath: [['$', '$']],
                  displayMath: [['$$', '$$']]
                },
                startup: {
                  pageReady: () => {
                    return MathJax.startup.defaultPageReady().then(() => {
                      // When content changes dynamically, this helps refresh the math rendering
                      const observer = new MutationObserver(() => {
                        if (window.MathJax) {
                          window.MathJax.typeset();
                        }
                      });
                      
                      observer.observe(document.body, {
                        childList: true,
                        subtree: true
                      });
                    });
                  }
                }
              };
            `,
          }}
        ></script>
      </head>
      <body className={inter.className} suppressHydrationWarning>
        <NextAuthProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            {children}
            <Toaster />
          </ThemeProvider>
        </NextAuthProvider>
      </body>
    </html>
  );
}
