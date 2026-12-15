import { notFound } from "next/navigation";
import { getTemplate, templates } from "@/data/templates";
import { Editor } from "@/components/editor/editor";
export function generateStaticParams() {
  return templates.map((template) => ({ templateId: template.id }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ templateId: string }>;
}) {
  const { templateId } = await params;
  return { title: `Edit ${getTemplate(templateId)?.name ?? "greeting card"}` };
}
export default async function EditorPage({
  params,
}: {
  params: Promise<{ templateId: string }>;
}) {
  const { templateId } = await params;
  const template = getTemplate(templateId);
  if (!template) notFound();
  return <Editor key={template.id} template={template} />;
}
