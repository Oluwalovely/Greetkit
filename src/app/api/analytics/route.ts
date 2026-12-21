import type { NextRequest } from "next/server";
import { z } from "zod";
import { config, readBody, reply } from "@/lib/analytics/server";
import { events, sources } from "@/lib/analytics/events";
import { getTemplate } from "@/data/templates";

const payload = z.strictObject({
  visit: z.uuidv4(),
  kind: z.enum(events),
  design: z.string().max(60).optional(),
  device: z.enum(["Phone", "Tablet", "Desktop"]),
  source: z.enum(sources),
});
export async function POST(req: NextRequest) {
  if (process.env.NEXT_PUBLIC_GREETKIT_ANALYTICS !== "true") return reply(404);
  if (req.headers.get("sec-gpc") === "1" || req.headers.get("dnt") === "1")
    return reply(200);
  const input = payload.safeParse(await readBody(req));
  if (!input.success) return reply(400);
  const { visit, kind, design, device, source } = input.data;
  if (
    kind === "home" || kind === "gallery"
      ? design !== undefined
      : !design || !getTemplate(design)
  )
    return reply(400);
  const country = process.env.VERCEL
    ? req.headers.get("x-vercel-ip-country")
    : null;
  try {
    const settings = config();
    if (!settings) return reply(503);
    const { error } = await settings.db.rpc("gk_record", {
      p_visit: visit,
      p_kind: kind,
      p_design: design ?? null,
      p_device: device,
      p_source: source,
      p_country: country && /^[A-Z]{2}$/.test(country) ? country : "ZZ",
    });
    return reply(error ? 503 : 200);
  } catch {
    return reply(503);
  }
}
