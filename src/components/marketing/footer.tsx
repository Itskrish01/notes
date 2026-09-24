import Link from "next/link";
import { Logo } from "@/components/ui/logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-body">A warm, fast notebook with an AI co-writer built in.</p>
        </div>
        {[
          { title: "Product", links: [["Features", "/#features"], ["AI co-writer", "/#ai"], ["Pricing", "/#pricing"]] },
          { title: "Account", links: [["Log in", "/login"], ["Sign up", "/register"], ["Your notes", "/dashboard"]] },
          { title: "More", links: [["Settings", "/dashboard/settings"], ["Credits", "/dashboard/billing"]] },
        ].map((col) => (
          <div key={col.title}>
            <p className="text-sm font-semibold">{col.title}</p>
            <ul className="mt-3 space-y-2">
              {col.links.map(([label, href]) => (
                <li key={label}>
                  <Link href={href} className="text-sm text-ink/55 transition-colors duration-200 hover:text-ink">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mx-auto flex max-w-[1200px] flex-col justify-between gap-2 px-5 pb-10 text-caption text-ink/40 sm:flex-row sm:px-8">
        <p>© {new Date().getFullYear()} Notes AI</p>
        <p>Synced by Firebase · AI by Groq</p>
      </div>
    </footer>
  );
}
