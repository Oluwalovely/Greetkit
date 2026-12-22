import { limitGreetingInput } from "./greeting";

const limits: Record<string, number> = {
  "business-name": 60,
  "greeting-title": 40,
  contact: 100,
};

export function characterLimit(id: string): number | undefined {
  return limits[id];
}

// Count a combined accent or a family emoji as one visible character.
const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
export function characters(text: string) {
  return Array.from(segmenter.segment(text), (part) => part.segment);
}

export function limitTextInput(
  id: string,
  input: HTMLInputElement | HTMLTextAreaElement,
  previous: string,
) {
  if (id === "greeting-message" && input instanceof HTMLTextAreaElement) {
    limitGreetingInput(input, previous);
    return;
  }
  const limit = characterLimit(id);
  if (!limit) return;
  if (id === "business-name" || id === "contact") {
    const line = input.value.replace(/[\r\n]+/g, " ");
    if (input.value !== line) input.value = line;
  }
  const next = input.value;
  const parts = characters(next);
  if (parts.length <= limit) return;
  const before = characters(previous).length;
  // Let people shorten an older draft without deleting its existing content.
  if (before > limit && parts.length < before) return;
  const caret = input.selectionStart ?? next.length;
  if (caret === next.length && before <= limit) {
    input.value = parts.slice(0, limit).join("");
    return;
  }
  // Never drop existing text after a mid-string insertion.
  const start = Math.max(0, caret - (next.length - previous.length));
  input.value = previous;
  input.setSelectionRange(start, start);
}
