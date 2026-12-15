import Link from "next/link";
import { templates } from "@/data/templates";
export function GalleryLoading() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="gallery-loading page-width"
      aria-busy="true"
    >
      <h1>Find a template for every good wish.</h1>
      <p role="status">Loading your template collection…</p>
      <div className="loading-previews" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <noscript>
        <p>Enable JavaScript to filter templates and personalise your card.</p>
        <ul>
          {templates.map((template) => (
            <li key={template.id}>
              <Link href={`/editor/${template.id}`}>{template.name}</Link>
            </li>
          ))}
        </ul>
      </noscript>
    </main>
  );
}
