import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { TemplateGallery } from "@/components/template-gallery";
export const metadata: Metadata = { title: "Greeting card templates" };
export default function TemplatesPage() {
  return (
    <>
      <SiteHeader active="templates" />
      <Suspense
        fallback={
          <main id="main-content" tabIndex={-1} className="page-loading">
            Loading templates…
          </main>
        }
      >
        <TemplateGallery />
      </Suspense>
    </>
  );
}
