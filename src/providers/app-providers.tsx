"use client";

import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import { AuthProvider } from "./auth-provider";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
      <AuthProvider>
        {children}
        <Toaster
          position="bottom-center"
          offset={24}
          toastOptions={{
            unstyled: true,
            classNames: {
              toast:
                "flex w-full items-center gap-3 rounded-full border-2 border-line bg-surface px-5 py-3 text-[15px] font-medium text-ink sm:w-auto",
              title: "leading-tight",
              description: "text-muted text-sm",
              icon: "shrink-0",
              actionButton:
                "ml-auto rounded-full bg-lavender px-3 py-1 text-sm font-medium text-vast border-2 border-vast",
              success: "[&_[data-icon]]:text-forest",
              error: "[&_[data-icon]]:text-danger",
            },
          }}
        />
      </AuthProvider>
    </ThemeProvider>
  );
}
