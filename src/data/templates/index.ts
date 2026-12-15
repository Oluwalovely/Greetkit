import emeraldChristmas from "./emerald-christmas.json";
import whiteChristmas from "./white-christmas.json";
import midnight2027 from "./midnight-2027.json";
import { templateSchema } from "@/lib/templates/schema";

export const templates = [emeraldChristmas, whiteChristmas, midnight2027].map(
  (template) => templateSchema.parse(template),
);

export function getTemplate(id: string) {
  return templates.find((template) => template.id === id);
}

export function categoryName(category: string) {
  return category === "christmas" ? "Christmas" : "New Year";
}
