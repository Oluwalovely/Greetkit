"use client";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <>
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="empty-state">
        <h1>We couldn’t open that page.</h1>
        <p>Please try again. Your saved drafts remain in this browser.</p>
        <button className="button primary" onClick={reset}>
          Try again
        </button>
        <Link href="/templates">Browse templates</Link>
      </main>
    </>
  );
}
