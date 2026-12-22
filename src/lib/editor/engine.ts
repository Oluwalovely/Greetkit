import { Canvas, FabricImage, Textbox, type FabricObject } from "fabric";
import type {
  CardDraft,
  CardElement,
  CardTemplate,
  TextElement,
} from "@/lib/templates/schema";
import { characterLimit, characters, limitTextInput } from "./text-limits";
import { GREETING_WORD_LIMIT, greetingWordCount } from "./greeting";
import { fitText } from "./text-fit";
import { labelFor } from "./labels";

export interface CanvasIssue {
  id: string;
  message: string;
}
interface EngineCallbacks {
  onSelect: (id: string | null) => void;
  onEdit: (id: string, patch: Partial<CardElement>, group?: string) => void;
  onIssues: (issues: CanvasIssue[]) => void;
}

/** One adapter for every template. JSON describes logical card elements; Fabric
 * owns glyph measurement, interaction and pixel rendering, never app state. */
export class CardEngine {
  readonly canvas: Canvas;
  private objects = new Map<string, FabricObject>();
  private ids = new WeakMap<FabricObject, string>();
  private imageSources = new Map<string, string>();
  private revision = 0;
  private disposed = false;
  private syncing = false;
  private issues: CanvasIssue[] = [];
  private renderPending: Promise<void> = Promise.resolve();
  private selection: string | null = null;
  private previousElements = new Map<string, CardElement>();
  private previousIssues = new Map<string, CanvasIssue[]>();
  private displayScale = 1;

  constructor(
    element: HTMLCanvasElement,
    private template: CardTemplate,
    private callbacks: EngineCallbacks,
  ) {
    this.canvas = new Canvas(element, {
      width: template.width,
      height: template.height,
      backgroundColor: "#ffffff",
      enableRetinaScaling: false,
      preserveObjectStacking: true,
      selection: false,
      // Consume gestures on the artwork so the first touch can select and drag.
      // The surrounding page remains scrollable on mobile.
      allowTouchScrolling: false,
    });
    this.canvas.on("selection:created", this.handleSelection);
    this.canvas.on("selection:updated", this.handleSelection);
    this.canvas.on("selection:cleared", () => {
      if (!this.syncing) {
        this.selection = null;
        callbacks.onSelect(null);
      }
    });
    this.canvas.on("object:modified", ({ target }) => {
      if (!target || this.syncing) return;
      const id = this.ids.get(target);
      if (id)
        callbacks.onEdit(id, {
          x: target.left,
          y: target.top,
          angle: target.angle,
          scaleX: target.scaleX,
          scaleY: target.scaleY,
          ...(target instanceof Textbox ? { width: target.width } : {}),
        });
    });
    this.canvas.on("text:editing:entered", ({ target }) => {
      const id = this.ids.get(target);
      if (!id) return;
      const input = target.hiddenTextarea;
      // Fabric creates a fresh textarea for each editing session. Limit its
      // value before Fabric updates the textbox, history and selection.
      input?.addEventListener("input", () => limitTextInput(id, input, target.text), true);
    });
    this.canvas.on("text:editing:exited", ({ target }) => {
      const id = this.ids.get(target);
      if (id === "business-name" && target.text !== target.text.trim()) {
        callbacks.onEdit(id, { text: target.text.trim() }, "text:" + id);
      }
    });
    this.canvas.on("text:changed", ({ target }) => {
      const id = this.ids.get(target);
      if (id && !this.syncing)
        callbacks.onEdit(id, { text: target.text }, `text:${id}`);
    });
    this.canvas.on("object:scaling", ({ target }) => {
      if (target instanceof FabricImage) target.set({ scaleY: target.scaleX });
    });
  }

  private handleSelection = () => {
    if (this.syncing) return;
    const object = this.canvas.getActiveObject();
    this.selection = object ? (this.ids.get(object) ?? null) : null;
    this.callbacks.onSelect(this.selection);
  };

  async initialize() {
    await document.fonts.ready;
    const background = await FabricImage.fromURL(this.template.background.src);
    if (this.disposed) {
      background.dispose();
      return;
    }
    background.set({
      left: 0,
      top: 0,
      originX: "left",
      originY: "top",
      scaleX: 1080 / background.width,
      scaleY: 1080 / background.height,
      selectable: false,
      evented: false,
    });
    this.canvas.backgroundImage = background;
    this.canvas.requestRenderAll();
  }

  resize(size: number) {
    if (this.disposed) return;
    this.canvas.setDimensions({ width: size, height: size }, { cssOnly: true });
    this.canvas.calcOffset();
    this.displayScale = size / this.template.width;
    this.objects.forEach((object) => this.sizeControls(object));
  }

  private sizeControls(object: FabricObject) {
    // Fabric controls are expressed in logical pixels; keep them usable on a
    // CSS-scaled mobile canvas without changing the exported artwork.
    object.set({
      cornerSize: 10 / this.displayScale,
      touchCornerSize: 44 / this.displayScale,
    });
    // Keep the rotation target away from neighbouring lines of text.
    object.controls.mtr.x = 0.5;
    object.controls.mtr.offsetX = 20 / this.displayScale;
    object.controls.mtr.offsetY = -20 / this.displayScale;
    if (object instanceof Textbox) {
      // Enlarged top/bottom touch handles can cover the neighbouring text line.
      // Touch users retain corner/width handles and precise Position controls.
      const coarse = window.matchMedia("(pointer: coarse)").matches;
      object.setControlsVisibility({ mt: !coarse, mb: !coarse });
    }
    object.setCoords();
  }

  select(id: string | null) {
    if (this.disposed) return;
    this.selection = id;
    const object = id ? this.objects.get(id) : undefined;
    if (this.canvas.getActiveObject() === object) return;
    this.syncing = true;
    if (object) this.canvas.setActiveObject(object);
    else this.canvas.discardActiveObject();
    this.syncing = false;
    this.canvas.requestRenderAll();
  }

  render(draft: CardDraft): Promise<void> {
    const revision = ++this.revision;
    this.renderPending = this.renderDraft(draft, revision);
    return this.renderPending;
  }

  private styleText(object: Textbox, element: TextElement): boolean {
    object.set({
      text: element.text,
      width: element.width,
      fontFamily: element.fontFamily,
      fontWeight: element.fontWeight,
      fontStyle: element.fontStyle,
      fill: element.color,
      textAlign: element.align,
      lineHeight: element.lineHeight,
      // Word wrapping preserves explicit newlines. Overlong words are caught by
      // the measured width instead of silently leaving the fitting constraint.
      splitByGrapheme: false,
    });
    const measure = (fontSize: number) => {
      object.set({ fontSize, width: element.width });
      object.initDimensions();
      return { width: object.width, height: object.height };
    };
    let fit = fitText(element.fontSize, element.minFontSize, element, measure);
    if (!fit.fits && measure(element.minFontSize).width > element.width) {
      object.set({ splitByGrapheme: true });
      fit = fitText(element.fontSize, element.minFontSize, element, measure);
    }
    object.set({ fontSize: fit.fontSize, width: element.width });
    object.initDimensions();
    return fit.fits;
  }

  private async renderDraft(draft: CardDraft, revision: number) {
    const newImages = new Map<string, FabricImage>();
    try {
      await Promise.all(
        draft.elements.map(async (element) => {
          if (
            element.type === "image" &&
            element.visible &&
            element.src &&
            this.imageSources.get(element.id) !== element.src
          ) {
            newImages.set(element.id, await FabricImage.fromURL(element.src));
          }
        }),
      );
      if (this.disposed || revision !== this.revision) {
        newImages.forEach((image) => image.dispose());
        return;
      }
      this.syncing = true;
      const issues: CanvasIssue[] = [];
      for (const element of draft.elements) {
        if (this.previousElements.get(element.id) === element) {
          issues.push(...(this.previousIssues.get(element.id) ?? []));
          continue;
        }
        const issueStart = issues.length;
        this.previousElements.set(element.id, element);
        let object = this.objects.get(element.id);
        if (element.type === "image") {
          if (!element.visible || !element.src) {
            if (object) {
              this.canvas.remove(object);
              object.dispose();
              this.objects.delete(element.id);
              this.imageSources.delete(element.id);
            }
            this.previousIssues.delete(element.id);
            continue;
          }
          const replacement = newImages.get(element.id);
          if (replacement) {
            if (object) {
              this.canvas.remove(object);
              object.dispose();
            }
            object = replacement;
            this.objects.set(element.id, object);
            this.ids.set(object, element.id);
            this.imageSources.set(element.id, element.src);
            this.canvas.add(object);
          }
        } else if (!object) {
          object = new Textbox(element.text, { width: element.width });
          this.objects.set(element.id, object);
          this.ids.set(object, element.id);
          this.canvas.add(object);
        }
        if (!object) continue;
        let scaleX = element.scaleX;
        let scaleY = element.scaleY;
        if (element.type === "text") {
          const fits = this.styleText(object as Textbox, element);
          const extra = element.id === "greeting-message"
            ? greetingWordCount(element.text) - GREETING_WORD_LIMIT
            : 0;
          const limit = characterLimit(element.id);
          if (limit && characters(element.text).length > limit)
            issues.push({
              id: element.id,
              message: `Shorten the ${labelFor(element.id).toLowerCase()} to ${limit} characters or fewer.`,
            });
          else if (extra > 0)
            issues.push({
              id: element.id,
              message: `Remove ${extra} ${extra === 1 ? "word" : "words"} to meet the ${GREETING_WORD_LIMIT}-word limit.`,
            });
          else if (!fits)
            issues.push({
              id: element.id,
              message: element.id === "greeting-message"
                ? "Your message is too long for this design. Shorten it or enlarge the text box, even if you’re under 50 words."
                : element.id === "business-name"
                  ? "Your business name is too long for this design. Try a shorter name or adjust the font size."
                  : `${labelFor(element.id)} is too long. Shorten the text, enlarge its box, or reduce the minimum size.`,
            });
        } else {
          const ratio = Math.min(
            element.width / object.width,
            element.height / object.height,
          );
          scaleX *= ratio;
          scaleY *= ratio;
        }
        object.set({
          left: element.x,
          top: element.y,
          originX: "center",
          originY: "center",
          angle: element.angle,
          scaleX,
          scaleY,
          borderColor: "#6546DB",
          cornerColor: "#ffffff",
          cornerStrokeColor: "#6546DB",
          transparentCorners: false,
          cornerSize: 13,
          touchCornerSize: 28,
          padding: 5,
          lockScalingFlip: true,
        });
        // Logos use a uniform resize gesture so their aspect ratio is retained.
        if (element.type === "image")
          object.setControlsVisibility({
            ml: false,
            mr: false,
            mt: false,
            mb: false,
          });
        this.sizeControls(object);
        const bounds = object.getBoundingRect();
        if (
          bounds.left < -0.5 ||
          bounds.top < -0.5 ||
          bounds.left + bounds.width > 1080.5 ||
          bounds.top + bounds.height > 1080.5
        ) {
          issues.push({
            id: element.id,
            message: `${labelFor(element.id)} extends outside the card. Adjust its position, size, or rotation.`,
          });
        }
        this.previousIssues.set(element.id, issues.slice(issueStart));
      }
      // Preserve JSON layer order even when a logo is inserted after text.
      draft.elements.forEach((element, index) => {
        const object = this.objects.get(element.id);
        if (object) this.canvas.moveObjectTo(object, index);
      });
      this.syncing = false;
      this.select(this.selection);
      this.issues = issues;
      this.callbacks.onIssues(issues);
      this.canvas.requestRenderAll();
    } finally {
      this.syncing = false;
    }
  }

  /** Convert actual image scale back into the JSON's fitted-box scale. */
  normalizePatch(
    id: string,
    patch: Partial<CardElement>,
    draft: CardDraft,
  ): Partial<CardElement> {
    const element = draft.elements.find((item) => item.id === id);
    const object = this.objects.get(id);
    if (
      element?.type === "image" &&
      object &&
      patch.scaleX !== undefined &&
      patch.scaleY !== undefined
    ) {
      const ratio = Math.min(
        element.width / object.width,
        element.height / object.height,
      );
      return {
        ...patch,
        scaleX: patch.scaleX / ratio,
        scaleY: patch.scaleY / ratio,
      };
    }
    return patch;
  }

  async export(format: "png" | "jpeg"): Promise<Blob> {
    await document.fonts.ready;
    await this.renderPending;
    if (this.issues.length)
      throw new Error("Resolve the highlighted card issues before exporting.");
    const active = this.canvas.getActiveObject();
    if (active instanceof Textbox && active.isEditing) active.exitEditing();
    this.canvas.renderAll();
    const output = this.canvas.toCanvasElement(1, {
      width: 1080,
      height: 1080,
    });
    return new Promise((resolve, reject) =>
      output.toBlob(
        (blob) =>
          blob
            ? resolve(blob)
            : reject(
                new Error("Export failed. Try again or use another browser."),
              ),
        `image/${format}`,
        0.95,
      ),
    );
  }

  dispose() {
    this.disposed = true;
    ++this.revision;
    this.objects.clear();
    this.previousElements.clear();
    this.previousIssues.clear();
    return this.canvas.dispose();
  }
}
