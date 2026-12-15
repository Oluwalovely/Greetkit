import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="empty-state">
        <h1>That card isn’t in our collection.</h1>
        <p>Choose one of our available greeting templates to get started.</p>
        <Link href="/templates" className="button primary">
          Browse templates
        </Link>
      </main>
    </>
  );
}
