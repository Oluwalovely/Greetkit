import Link from "next/link";
import { Brand } from "./brand";

export function SiteFooter() {
  return (
    <footer className="site-footer page-width">
      <div className="footer-brand">
        <Brand />
        <p>Good wishes, beautifully personal.</p>
      </div>
      <nav aria-label="Footer navigation">
        <Link href="/templates">Templates</Link>
        <Link href="/#how-it-works">How it works</Link>
        <Link href="/#faq">FAQs</Link>
        <Link href="/privacy">Privacy Policy</Link>
        <Link href="/terms">Terms of Use</Link>
        <Link href="/licence">Commercial Usage Licence</Link>
      </nav>
      <span>Made for your business.</span>
    </footer>
  );
}
