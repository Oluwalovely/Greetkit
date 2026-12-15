"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Grid2X2, Search, Sparkles, TreePine } from "lucide-react";
import { templates } from "@/data/templates";
import { TemplateCard } from "./template-card";
const filters = [
  { id: "all", name: "All templates", icon: Grid2X2, count: templates.length },
  {
    id: "christmas",
    name: "Christmas",
    icon: TreePine,
    count: templates.filter((item) => item.category === "christmas").length,
  },
  {
    id: "new-year",
    name: "New Year",
    icon: Sparkles,
    count: templates.filter((item) => item.category === "new-year").length,
  },
];
export function TemplateGallery() {
  const params = useSearchParams();
  const initial = params.get("category");
  const [category, setCategory] = useState(
    initial === "christmas" || initial === "new-year" ? initial : "all",
  );
  const [query, setQuery] = useState("");
  const filtered = templates.filter(
    (template) =>
      (category === "all" || template.category === category) &&
      `${template.name} ${template.category}`
        .toLowerCase()
        .replaceAll("-", " ")
        .includes(query.toLowerCase().trim()),
  );
  return (
    <main id="main-content" tabIndex={-1} className="gallery-layout">
      <aside className="gallery-sidebar">
        <h2>Browse templates</h2>
        <div className="category-list" aria-label="Template categories">
          {filters.map(({ id, name, icon: Icon, count }) => (
            <button
              type="button"
              key={id}
              onClick={() => setCategory(id)}
              aria-pressed={category === id}
            >
              <Icon size={20} />
              <span>{name}</span>
              <small>{count}</small>
            </button>
          ))}
        </div>
        <div className="sidebar-note">
          <Sparkles size={23} />
          <h3>
            A good wish,
            <br />
            made your own.
          </h3>
          <p>
            Every design includes editable text, your business logo, and free
            downloads.
          </p>
        </div>
      </aside>
      <section className="gallery-content">
        <div className="gallery-heading">
          <h1>
            Find a template for
            <br className="desktop-break" /> every good wish.
          </h1>
          <p>Thoughtful designs. Your business. A personal touch.</p>
        </div>
        <div className="gallery-tools">
          <label className="search-field">
            <Search size={20} />
            <span className="sr-only">Search templates</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              type="search"
              placeholder="Search Christmas, New Year…"
            />
          </label>
          <span className="format-tag">1080 × 1080 · Square</span>
        </div>
        <p className="result-count" role="status">
          {filtered.length} {filtered.length === 1 ? "template" : "templates"}
          {category !== "all"
            ? ` for ${category === "christmas" ? "Christmas" : "New Year"}`
            : " to make your own"}
        </p>
        {filtered.length ? (
          <div className="template-grid">
            {filtered.map((template) => (
              <TemplateCard key={template.id} template={template} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Search size={32} />
            <h2>No cards found</h2>
            <p>Try another search or explore all three designs.</p>
            <button
              className="button primary"
              onClick={() => {
                setQuery("");
                setCategory("all");
              }}
            >
              Show all templates <ArrowRight size={18} />
            </button>
          </div>
        )}
        <div className="gallery-footnote">
          <Sparkles size={17} /> All designs are free to personalize and
          download. No account needed.
        </div>
      </section>
    </main>
  );
}
