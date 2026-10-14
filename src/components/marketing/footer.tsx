import Link from "next/link";
import { LogoMark } from "@/components/ui/logo";

export function SiteFooter() {
  return (
    <footer className="bg-midnight text-white dark:border-t dark:border-line">
      <div className="mx-auto grid max-w-[1200px] grid-cols-3 gap-x-6 gap-y-10 px-5 py-12 sm:px-8 sm:py-16 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div className="col-span-3 md:col-span-1">
          <Link href="/" className="inline-flex items-center gap-2 text-[17px] font-semibold tracking-[-0.02em]">
            <LogoMark inverted /> notes ai
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/55">
            The notebook that writes back. Draft freely, then let AI summarize, translate and polish.
          </p>
        </div>
        {[
          { title: "Product", links: [["Features", "/#features"], ["AI co-writer", "/#ai"], ["Pricing", "/#pricing"]] },
          { title: "Account", links: [["Log in", "/login"], ["Sign up", "/register"], ["Your notes", "/dashboard"]] },
          { title: "More", links: [["Settings", "/dashboard/settings"], ["Credits", "/dashboard/billing"]] },
        ].map((col) => (
          <div key={col.title}>
            <p className="text-sm font-medium text-white">{col.title}</p>
            <ul className="mt-3 space-y-2.5">
              {col.links.map(([label, href]) => (
                <li key={label}>
                  <Link href={href} className="text-sm text-white/55 transition-colors duration-200 hover:text-white">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1200px] flex-col justify-between gap-2 px-5 py-6 text-caption text-white/40 sm:flex-row sm:px-8">
          <p>© {new Date().getFullYear()} Notes AI</p>
          <p>Synced by Firebase · AI by Groq · Payments by PayPal</p>
        </div>
      </div>
    </footer>
  );
}
