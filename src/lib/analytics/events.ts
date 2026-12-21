export const events = [
  "home",
  "gallery",
  "editor",
  "edit",
  "png",
  "jpeg",
  "retry",
  "export_error",
  "preview_error",
  "render_error",
] as const;
export type EventName = (typeof events)[number];
