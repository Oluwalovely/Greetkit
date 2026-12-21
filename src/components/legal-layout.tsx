import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";

export function LegalLayout({
  title,
  updated,
  children,
}: {
  title: string;
  updated?: { date: string; label: string };
  children: React.ReactNode;
}) {
  return (
    <>
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="legal-page page-width">
        <h1>{title}</h1>
        <p className="legal-intro">
          GreetKit · Updated{" "}
          <time dateTime={updated?.date ?? "2026-12-18"}>
            {updated?.label ?? "18 December 2026"}
          </time>
        </p>
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
