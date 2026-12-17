import { z } from "zod";

const geometry = {
  id: z.string().min(1),
  binding: z.string().min(1),
  x: z.number().finite(),
  y: z.number().finite(),
  width: z.number().finite().positive(),
  height: z.number().finite().positive(),
  editable: z.literal(true),
  angle: z.number().finite().default(0),
  scaleX: z.number().finite().positive().default(1),
  scaleY: z.number().finite().positive().default(1),
};

export const textElementSchema = z.object({
  ...geometry,
  type: z.literal("text"),
  text: z.string().max(5000),
  fontFamily: z.enum(["Arial", "Georgia", "Verdana", "Times New Roman"]),
  fontSize: z.number().min(10).max(200),
  minFontSize: z.number().min(8).max(200),
  fontWeight: z.enum(["normal", "bold"]),
  fontStyle: z.enum(["normal", "italic"]),
  color: z.string().regex(/^#[0-9a-f]{6}$/i),
  align: z.enum(["left", "center", "right"]),
  lineHeight: z.number().min(0.8).max(2),
});

export const imageElementSchema = z.object({
  ...geometry,
  type: z.literal("image"),
  fit: z.literal("contain"),
  visible: z.boolean(),
  src: z
    .string()
    .regex(/^data:image\/(png|jpeg|webp);base64,/)
    .optional(),
});

export const elementSchema = z.discriminatedUnion("type", [
  textElementSchema,
  imageElementSchema,
]);
export const templateSchema = z
  .object({
    schemaVersion: z.literal(1),
    id: z.string().regex(/^[a-z0-9-]+$/),
    name: z.string().min(1),
    category: z.enum([
      "christmas",
      "new-year",
      "seasons-greetings",
      "customer-appreciation",
      "new-month",
    ]),
    tier: z.literal("free"),
    width: z.literal(1080),
    height: z.literal(1080),
    thumbnail: z.string().startsWith("/thumbnails/"),
    background: z.object({
      src: z.string().startsWith("/backgrounds/"),
      locked: z.literal(true),
    }),
    elements: z
      .array(elementSchema)
      .min(1)
      .refine(
        (items) => new Set(items.map((item) => item.id)).size === items.length,
        "Element IDs must be unique",
      ),
  })
  .superRefine((template, ctx) => {
    template.elements.forEach((element, index) => {
      if (element.type === "text" && element.minFontSize > element.fontSize) {
        ctx.addIssue({
          code: "custom",
          path: ["elements", index, "minFontSize"],
          message: "Minimum font size exceeds preferred font size",
        });
      }
    });
  });

export type CardTemplate = z.infer<typeof templateSchema>;
export type CardElement = z.infer<typeof elementSchema>;
export type TextElement = z.infer<typeof textElementSchema>;
export type ImageElement = z.infer<typeof imageElementSchema>;

export const draftSchema = z.object({
  version: z.literal(1),
  templateId: z.string(),
  templateVersion: z.literal(1),
  elements: z.array(elementSchema),
});
export type CardDraft = z.infer<typeof draftSchema>;

export function createDraft(template: CardTemplate): CardDraft {
  return {
    version: 1,
    templateVersion: 1,
    templateId: template.id,
    elements: structuredClone(template.elements),
  };
}

export function parseDraft(value: unknown, template: CardTemplate): CardDraft {
  const draft = draftSchema.parse(value);
  if (
    draft.templateId !== template.id ||
    draft.elements.length !== template.elements.length ||
    draft.elements.some(
      (element, index) =>
        element.id !== template.elements[index].id ||
        element.type !== template.elements[index].type,
    )
  ) {
    throw new Error("This draft does not match the template.");
  }
  if (
    draft.elements.some(
      (element) =>
        element.type === "text" && element.minFontSize > element.fontSize,
    )
  ) {
    throw new Error("This draft has invalid font size constraints.");
  }
  return draft;
}
