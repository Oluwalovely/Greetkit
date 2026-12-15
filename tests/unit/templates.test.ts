import { describe, expect, it } from "vitest";
import { templates } from "@/data/templates";
import {
  createDraft,
  parseDraft,
  templateSchema,
} from "@/lib/templates/schema";
import { fitText } from "@/lib/editor/text-fit";
import { createEditorStore } from "@/lib/editor/store";

describe("template validation", () => {
  it.each(templates)("validates $id and a round-trip draft", (template) => {
    expect(templateSchema.parse(template).width).toBe(1080);
    expect(
      parseDraft(JSON.parse(JSON.stringify(createDraft(template))), template),
    ).toEqual(createDraft(template));
  });
  it("rejects unknown element types, duplicate IDs and invalid font constraints", () => {
    const template = structuredClone(templates[0]);
    expect(
      templateSchema.safeParse({
        ...template,
        elements: [{ ...template.elements[0], type: "video" }],
      }).success,
    ).toBe(false);
    expect(
      templateSchema.safeParse({
        ...template,
        elements: [template.elements[1], template.elements[1]],
      }).success,
    ).toBe(false);
    expect(
      templateSchema.safeParse({
        ...template,
        elements: [{ ...template.elements[1], minFontSize: 199 }],
      }).success,
    ).toBe(false);
  });
  it("rejects mismatched, stale and external-image drafts", () => {
    const draft = createDraft(templates[0]);
    expect(() => parseDraft(draft, templates[1])).toThrow();
    expect(() => parseDraft({ ...draft, version: 2 }, templates[0])).toThrow();
    expect(() =>
      parseDraft({ ...draft, elements: draft.elements.slice(1) }, templates[0]),
    ).toThrow();
    expect(() =>
      parseDraft(
        {
          ...draft,
          elements: [
            { ...draft.elements[0], src: "https://example.com/logo.png" },
            ...draft.elements.slice(1),
          ],
        },
        templates[0],
      ),
    ).toThrow();
  });
});

describe("text fitting", () => {
  it("keeps the requested size when both dimensions fit", () => {
    expect(
      fitText(94, 46, { width: 680, height: 218 }, (size) => ({
        width: size * 5,
        height: size * 2,
      })),
    ).toEqual({ fontSize: 94, fits: true });
  });
  it("finds the largest fitting size across a wrapping boundary", () => {
    const measure = (size: number) => ({
      width: 200,
      height: Math.ceil((100 * size) / 200) * size,
    });
    const result = fitText(94, 12, { width: 200, height: 200 }, measure);
    expect(result.fits).toBe(true);
    expect(measure(result.fontSize).height).toBeLessThanOrEqual(200);
    expect(measure(result.fontSize + 1).height).toBeGreaterThan(200);
  });
  it("checks width and reports overflow even at minimum size", () => {
    expect(
      fitText(40, 18, { width: 100, height: 60 }, (size) => ({
        width: size * 8,
        height: size,
      })),
    ).toEqual({ fontSize: 18, fits: false });
  });
  it("honors intentional multiline height", () => {
    expect(
      fitText(50, 10, { width: 500, height: 100 }, (size) => ({
        width: 200,
        height: 3 * size,
      })),
    ).toEqual({ fontSize: 33, fits: true });
  });
});

describe("editor history", () => {
  it("undoes and redoes text, logo and transform edits, including reset", () => {
    const store = createEditorStore(templates[0]);
    const initial = store.getState().draft;
    store.getState().update("business-name", { text: "Acme" });
    store.getState().update("business-logo", {
      src: "data:image/png;base64,abc",
      visible: true,
    });
    store.getState().update("greeting-title", { angle: 12, x: 500 });
    const edited = store.getState().draft;
    store.getState().reset();
    expect(store.getState().draft).toEqual(initial);
    store.getState().undo();
    expect(store.getState().draft).toEqual(edited);
    store.getState().undo();
    expect(
      store
        .getState()
        .draft.elements.find((item) => item.id === "greeting-title")?.angle,
    ).toBe(0);
    store.getState().redo();
    expect(store.getState().draft).toEqual(edited);
  });
  it("coalesces typing and clears redo after a new edit", () => {
    const store = createEditorStore(templates[0]);
    store.getState().update("business-name", { text: "A" }, "typing");
    store.getState().update("business-name", { text: "Acme" }, "typing");
    expect(store.getState().past).toHaveLength(1);
    store.getState().undo();
    store.getState().update("contact", { text: "acme.com" });
    expect(store.getState().future).toHaveLength(0);
  });
});
