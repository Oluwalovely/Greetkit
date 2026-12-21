import type { NextRequest } from "next/server";
import { z } from "zod";
import { config, readBody, reply } from "@/lib/analytics/server";
import { events } from "@/lib/analytics/events";
import { getTemplate } from "@/data/templates";

const payload = z.strictObject({
  kind: z.enum(events),
  design: z.string().max(60).optional(),
});
export async function POST(req: NextRequest) {
  if (process.env.NEXT_PUBLIC_GREETKIT_ANALYTICS !== "true") return reply(404);
  if (req.headers.get("sec-gpc") === "1" || req.headers.get("dnt") === "1")
    return reply(200);
  const input = payload.safeParse(await readBody(req));
  if (!input.success) return reply(400);
  const { kind, design } = input.data;
  if (
    kind === "home" || kind === "gallery"
      ? design !== undefined
      : !design || !getTemplate(design)
  )
    return reply(400);
  try {
    const settings = config();
    if (!settings) return reply(503);
    const { error } = await settings.db.rpc("gk_count", {
      p_kind: kind,
      p_design: design ?? null,
    });
    return reply(error ? 503 : 200);
  } catch {
    return reply(503);
  }
}
