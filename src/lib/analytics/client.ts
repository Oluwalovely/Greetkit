import { type EventName } from "./events";
export const enabled = process.env.NEXT_PUBLIC_GREETKIT_ANALYTICS === "true";
const preference = "gk-analytics";
export function choice() {
  try {
    if (
      !enabled ||
      navigator.doNotTrack === "1" ||
      (navigator as Navigator & { globalPrivacyControl?: boolean })
        .globalPrivacyControl
    )
      return "blocked";
    return localStorage.getItem(preference) ?? "unset";
  } catch {
    return "blocked";
  }
}
export function choose(allow: boolean) {
  try {
    localStorage.setItem(preference, allow ? "yes" : "no");
    window.dispatchEvent(new Event("gk-choice"));
  } catch {
    return false;
  }
  return true;
}
export function track(kind: EventName, design?: string) {
  if (choice() !== "yes") return;
  try {
    void fetch("/api/analytics", {
      method: "POST",
      body: JSON.stringify({ kind, design }),
      headers: { "Content-Type": "application/json" },
      credentials: "omit",
      referrerPolicy: "origin",
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* Private browsing and storage limits must never interrupt editing. */
  }
}
