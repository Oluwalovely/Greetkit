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
export const sources = [
  "Direct",
  "Google",
  "Instagram",
  "WhatsApp",
  "Facebook",
  "LinkedIn",
  "Other",
] as const;
export function referral(referrer: string, origin: string) {
  if (!referrer) return "Direct";
  try {
    const url = new URL(referrer);
    if (url.origin === origin) return "Direct";
    const host = url.hostname;
    if (/(^|\.)google\.(com|[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})$/.test(host))
      return "Google";
    for (const source of [
      "Instagram",
      "WhatsApp",
      "Facebook",
      "LinkedIn",
    ] as const) {
      const domain = source.toLowerCase() + ".com";
      if (host === domain || host.endsWith("." + domain)) return source;
    }
  } catch {}
  return "Other";
}
