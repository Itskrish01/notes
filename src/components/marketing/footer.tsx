import Link from "next/link";
import { Logo } from "@/components/ui/logo";

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-vast text-cream">
      <div className="mx-auto grid max-w-[1200px] gap-12 px-5 py-16 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo className="text-cream" />
          <p className="mt-5 max-w-xs text-[15px] leading-snug text-cream/60">
            An editorial notebook with an AI co-writer. Made for people who think
            in drafts.
          </p>
        </div>
        {[
          { title: "Product", links: [["Features", "/#features"], ["AI co-writer", "/#ai"], ["Pricing", "/#pricing"]] },
          { title: "Account", links: [["Log in", "/login"], ["Create account", "/register"], ["Dashboard", "/dashboard"]] },
          { title: "More", links: [["Settings", "/dashboard/settings"], ["Credits", "/dashboard/billing"]] },
        ].map((col) => (
          <div key={col.title}>
            <p className="text-sm font-medium uppercase tracking-[0.14em] text-cream/40">{col.title}</p>
            <ul className="mt-4 space-y-2.5">
              {col.links.map(([label, href]) => (
                <li key={label}>
                  <Link href={href} className="text-[15px] text-cream/80 hover:text-cream hover:underline decoration-lavender decoration-2 underline-offset-4">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mx-auto flex max-w-[1200px] flex-col justify-between gap-2 border-t border-cream/15 px-5 py-6 text-sm text-cream/40 sm:flex-row sm:px-8">
        <p>© {new Date().getFullYear()} Notes AI</p>
        <p>Synced by Firebase · Written by you</p>
      </div>
    </footer>
  );
}
