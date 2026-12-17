export const categories = [
  { id: "christmas", name: "Christmas" },
  { id: "new-year", name: "New Year" },
  { id: "seasons-greetings", name: "Season’s Greetings" },
  { id: "customer-appreciation", name: "Customer Appreciation" },
  { id: "new-month", name: "Happy New Month" },
] as const;
export type Category = (typeof categories)[number]["id"];
export type GalleryCategory = "all" | Category;
export function parseCategory(
  value: string | null | undefined,
): GalleryCategory {
  return categories.some((c) => c.id === value) ? (value as Category) : "all";
}
export function categoryName(value: string) {
  return categories.find((c) => c.id === value)?.name ?? value;
}
