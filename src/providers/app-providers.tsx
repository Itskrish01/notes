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
                "flex w-full items-center gap-2.5 rounded-lg bg-surface px-4 py-3 text-sm font-medium text-ink shadow-float sm:w-auto",
              title: "leading-snug",
              description: "text-ink/50 text-caption",
              icon: "shrink-0",
              actionButton:
                "ml-auto rounded-md bg-primary-tint px-2 py-1 text-caption font-medium text-primary hover:bg-primary/15",
              success: "[&_[data-icon]]:text-primary",
              error: "[&_[data-icon]]:text-danger",
            },
          }}
        />
      </AuthProvider>
    </ThemeProvider>
  );
}
