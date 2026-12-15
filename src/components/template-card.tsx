import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { categoryName } from "@/data/templates";
import type { CardTemplate } from "@/lib/templates/schema";
export function TemplateCard({ template }: { template: CardTemplate }) {
  return (
    <article className="template-card">
      <Link
        className="template-image-link"
        href={`/editor/${template.id}`}
        aria-label={`Customize ${template.name}`}
      >
        <Image
          src={template.thumbnail}
          alt={`${template.name} greeting card preview`}
          width={540}
          height={540}
        />
        <span className="template-overlay">
          Customize this card <ArrowUpRight size={18} />
        </span>
      </Link>
      <div className="template-card-info">
        <div>
          <h2>
            <Link href={`/editor/${template.id}`}>{template.name}</Link>
          </h2>
          <p>
            {categoryName(template.category)} <span aria-hidden="true">·</span>{" "}
            Square
          </p>
        </div>
        <Link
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
