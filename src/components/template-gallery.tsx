"use client";
import { useEffect, useState, type ReactNode } from "react";
import { leaveGallery } from "@/lib/editor/template-switch";
import { ArrowRight, Grid2X2, Search, Sparkles, TreePine } from "lucide-react";

export interface GalleryItem {
  id: string;
  name: string;
  category: string;
  card: ReactNode;
}
import {
  categories,
  categoryName,
  parseCategory,
  type GalleryCategory,
} from "@/lib/templates/categories";
const filterLabels = [
  { id: "all", name: "All templates", icon: Grid2X2 },
  ...categories.map((category) => ({
    ...category,
    icon: category.id === "christmas" ? TreePine : Sparkles,
  })),
] as const;
const normalise = (value: string) =>
  value
    .toLowerCase()
    .replace(/['\u2019]/g, "")
    .replace(/[-\s]+/g, " ")
    .trim();

/** Server-rendered cards are passed through this small filtering island. Neither
 * Fabric nor the full template JSON/Zod registry is shipped with the gallery. */
export function TemplateGallery({
  items,
  initialCategory,
  initialQuery,
}: {
  items: GalleryItem[];
  initialCategory: GalleryCategory;
  initialQuery: string;
}) {
  const [category, setCategory] = useState(initialCategory);
  const [query, setQuery] = useState(initialQuery);
  useEffect(() => {
    const restore = () => {
      const params = new URLSearchParams(window.location.search);
      setCategory(parseCategory(params.get("category")));
      setQuery(params.get("q") ?? "");
    };
    window.addEventListener("popstate", restore);
    return () => {
      leaveGallery();
      window.removeEventListener("popstate", restore);
    };
  }, []);
  function filter(
    nextCategory: GalleryCategory,
    nextQuery: string,
    replace = false,
  ) {
    setCategory(nextCategory);
    setQuery(nextQuery);
    const params = new URLSearchParams();
    if (nextCategory !== "all") params.set("category", nextCategory);
    if (nextQuery.trim()) params.set("q", nextQuery);
    const url = `/templates${params.size ? `?${params}` : ""}`;
    if (replace) window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
  }
  const search = normalise(query);
  const filtered = items.filter(
    (item) =>
      (category === "all" || item.category === category) &&
      normalise(
        `${item.name} ${item.category} ${categoryName(item.category)}`,
      ).includes(search),
  );
  return (
    <main id="main-content" tabIndex={-1} className="gallery-layout">
      <aside className="gallery-sidebar">
        <h2>Browse templates</h2>
        <form
          action="/templates"
          className="category-list"
          aria-label="Template categories"
          onSubmit={(event) => event.preventDefault()}
        >
          <input type="hidden" name="q" value={query} />
          {filterLabels.map(({ id, name, icon: Icon }) => (
            <button
              type="submit"
              name="category"
              value={id}
              key={id}
              onClick={() => {
                filter(id, query);
                if (window.matchMedia("(max-width: 760px)").matches)
                  window.scrollTo({ top: 0, behavior: "instant" });
              }}
              aria-pressed={category === id}
            >
              <Icon size={20} aria-hidden="true" />
              <span>{name}</span>
              <small>
                {id === "all"
                  ? items.length
                  : items.filter((item) => item.category === id).length}
              </small>
            </button>
          ))}
        </form>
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
        <form
          action="/templates"
          role="search"
          className="gallery-tools"
          onSubmit={(event) => {
            event.preventDefault();
            filter(category, query);
          }}
        >
          <input type="hidden" name="category" value={category} />
          <label className="search-field">
            <Search size={20} aria-hidden="true" />
            <span className="sr-only">Search templates</span>
            <input
              name="q"
              value={query}
              onChange={(event) => filter(category, event.target.value, true)}
              type="search"
              placeholder="Search designs or occasions…"
            />
          </label>
          <span className="format-tag">1080 × 1080 · Square</span>
        </form>
        <p className="result-count" role="status" aria-live="polite">
          {filtered.length} {filtered.length === 1 ? "template" : "templates"}
          {category !== "all"
            ? ` for ${categoryName(category)}`
            : " to make your own"}
        </p>
        {filtered.length ? (
          <div className="template-grid">
            {filtered.map((item) => (
              <div key={item.id}>{item.card}</div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Search size={32} aria-hidden="true" />
            <h2>No cards found</h2>
            <p>Try another search or explore all {items.length} designs.</p>
            <button
              className="button primary"
              onClick={() => filter("all", "")}
            >
              Show all templates <ArrowRight size={18} />
            </button>
          </div>
        )}
        <div className="gallery-footnote">
          <Sparkles size={17} />
          All designs are free to personalise and download. No account needed.
        </div>
      </section>
    </main>
  );
}
