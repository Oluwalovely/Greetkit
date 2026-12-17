import { parseCategory } from "@/lib/templates/categories";
import { Suspense } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { TemplateGallery } from "@/components/template-gallery";
import { TemplateCard } from "@/components/template-card";
import { GalleryLoading } from "@/components/gallery-loading";
import { templates } from "@/data/templates";
import { pageMetadata } from "@/lib/site";
export const metadata = pageMetadata(
  "Greeting card templates",
  "Browse 30 original greeting cards for Christmas, New Year, seasonal wishes, customer appreciation and a happy new month. Personalise a design with your business branding and download it free.",
  "/templates",
);
type Query = Promise<{ category?: string; q?: string }>;
async function Gallery({ searchParams }: { searchParams: Query }) {
  const query = await searchParams;
  const category = parseCategory(query.category);
  return (
    <TemplateGallery
      key={`${category}:${query.q ?? ""}`}
      initialCategory={category}
      initialQuery={query.q ?? ""}
      items={templates.map((template) => ({
        id: template.id,
        name: template.name,
        category: template.category,
        card: <TemplateCard template={template} />,
      }))}
    />
  );
}
export default function TemplatesPage({
  searchParams,
}: {
  searchParams: Query;
}) {
  return (
    <>
      <SiteHeader active="templates" />
      <Suspense fallback={<GalleryLoading />}>
        <Gallery searchParams={searchParams} />
      </Suspense>
      <SiteFooter />
    </>
  );
}
