import { notFound } from "next/navigation";
import { getTemplate, templates } from "@/data/templates";
import { Editor } from "@/components/editor/editor";
import { pageMetadata } from "@/lib/site";
export function generateStaticParams() {
  return templates.map((template) => ({ templateId: template.id }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ templateId: string }>;
}) {
  const { templateId } = await params;
  const template = getTemplate(templateId);
  if (!template)
    return { title: "Card not found", robots: { index: false, follow: true } };
  return pageMetadata(
    `Edit ${template.name}`,
    `Personalise the ${template.name} greeting card with your business logo, message, and colours. Download a 1080 × 1080 PNG or JPEG.`,
    `/editor/${template.id}`,
  );
}
export default async function EditorPage({
  params,
}: {
  params: Promise<{ templateId: string }>;
}) {
  const { templateId } = await params;
  const template = getTemplate(templateId);
  if (!template) notFound();
  const alternatives = templates
    .filter(({ id }) => id !== template.id)
    .slice(0, 5)
    .map(({ id, name }) => ({ id, name }));
  return (
    <Editor key={template.id} template={template} alternatives={alternatives} />
  );
}
