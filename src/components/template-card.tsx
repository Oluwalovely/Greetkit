import { TemplateImage } from "./template-image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { categoryName } from "@/data/templates";
import type { CardTemplate } from "@/lib/templates/schema";
import { previewSource } from "@/lib/templates/preview";
export function TemplateCard({
  template,
  headingLevel = 2,
}: {
  template: CardTemplate;
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 3 ? "h3" : "h2";
  return (
    <article className="template-card">
      <Link
        prefetch={false}
        className="template-image-link"
        href={`/editor/${template.id}`}
        aria-label={`Customize ${template.name}`}
      >
        <TemplateImage
          src={previewSource(template)}
          alt={`${template.name} greeting card preview`}
          sizes="(max-width: 390px) 90vw, (max-width: 1000px) 45vw, 30vw"
        />
        <span className="template-overlay">
          Customize this card <ArrowUpRight size={18} />
        </span>
      </Link>
      <div className="template-card-info">
        <div>
          <Heading>
            <Link prefetch={false} href={`/editor/${template.id}`}>
              {template.name}
            </Link>
          </Heading>
          <p>
            {categoryName(template.category)} <span aria-hidden="true">·</span>{" "}
            Square
          </p>
        </div>
        <Link
          prefetch={false}
          href={`/editor/${template.id}`}
          className="icon-button"
          aria-label={`Open ${template.name} editor`}
        >
          <ArrowUpRight size={20} />
        </Link>
      </div>
    </article>
  );
}
