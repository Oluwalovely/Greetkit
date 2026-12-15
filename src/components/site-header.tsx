import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Brand } from "./brand";
export function SiteHeader({ active }: { active?: "templates" }) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <Brand />
        <nav aria-label="Main navigation">
          <Link
            href="/templates"
            aria-current={active === "templates" ? "page" : undefined}
          >
            Templates
          </Link>
          <Link className="how-link" href="/#how-it-works">
            How it works
          </Link>
        </nav>
        <Link href="/templates" className="button primary header-cta">
          Create a card <ArrowUpRight size={16} />
        </Link>
      </div>
    </header>
  );
}
