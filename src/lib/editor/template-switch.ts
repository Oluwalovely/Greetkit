import type { CardDraft, CardTemplate } from "@/lib/templates/schema";

// One navigation only. Never put messages or logo bytes in URLs or web storage.
let pending: {
  target?: string;
  source: string;
  text: Map<string, string>;
  logo?: string;
} | undefined;

export function prepareSwitch(template: CardTemplate, draft: CardDraft, target?: string) {
  const text = new Map<string, string>();
  let logo: string | undefined;
  for (const item of draft.elements) {
    const original = template.elements.find((entry) => entry.id === item.id);
    if (item.type === "text" && original?.type === "text" && item.text !== original.text) {
      text.set(item.binding, item.text);
    }
    if (item.type === "image" && item.visible) logo = item.src;
  }
  pending = { target, source: template.id, text, logo };
}

export function leaveGallery() {
  // React can replay gallery effects without navigating away in development.
  const path = window.location.pathname;
  if (path !== "/templates" && !path.startsWith("/editor/")) pending = undefined;
}

export function takeSwitch(draft: CardDraft, template: CardTemplate) {
  const details = pending;
  pending = undefined;
  if (!details || details.source === template.id ||
      (details.target && details.target !== template.id)) return;

  let conflict = false;
  let changed = false;
  const elements = draft.elements.map((item, index) => {
    const original = template.elements[index];
    if (item.type === "text" && original.type === "text") {
      const text = details.text.get(item.binding);
      if (text !== undefined && text !== item.text) {
        changed = true;
        if (item.text !== original.text) conflict = true;
        return { ...item, text };
      }
    }
    if (item.type === "image" && details.logo && item.src !== details.logo) {
      changed = true;
      if (item.src) conflict = true;
      return { ...item, src: details.logo, visible: true };
    }
    return item;
  });
  if (changed) return { draft: { ...draft, elements }, conflict };
}
