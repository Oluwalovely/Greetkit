import type { NextRequest } from "next/server";
import { z } from "zod";
import { config, cookie, readBody, reply } from "@/lib/analytics/server";
import { templates, categoryName } from "@/data/templates";

const credentials = z.strictObject({
  email: z.email().max(254),
  password: z.string().min(1).max(256),
});
export async function POST(req: NextRequest) {
  const body = await readBody(req);
  if (body?.logout === true) {
    const res = reply(200);
    res.cookies.delete({ name: cookie, path: "/api/admin" });
    return res;
  }
  const input = credentials.safeParse(body);
  if (!input.success) return reply(400);
  try {
    const settings = config();
    if (!settings) return reply(503);
    const { data, error } = await settings.auth.signInWithPassword(input.data);
    if (
      error ||
      !data.session ||
      data.user?.id !== settings.owner ||
      !data.user.email_confirmed_at
    )
      return reply(error?.status === 429 ? 429 : 401);
    const res = reply(200);
    res.cookies.set(cookie, data.session.access_token, {
      httpOnly: true,
      secure: req.nextUrl.protocol === "https:" || !!process.env.VERCEL,
      sameSite: "strict",
      path: "/api/admin",
      maxAge: Math.min(3600, data.session.expires_in),
    });
    return res;
  } catch {
    return reply(503);
  }
}
export async function GET(req: NextRequest) {
  const days = Number(req.nextUrl.searchParams.get("days") ?? 30);
  if (![7, 30, 90].includes(days)) return reply(400);
  try {
    const settings = config();
    if (!settings) return reply(503);
    const token = req.cookies.get(cookie)?.value;
    if (!token) return reply(401);
    const {
      data: { user },
      error,
    } = await settings.auth.getUser(token);
    if (
      error ||
      !user ||
      user.id !== settings.owner ||
      !user.email_confirmed_at
    )
      return reply(401);
    const result = await settings.db.rpc("gk_totals", { p_days: days });
    if (result.error || !result.data) return reply(502);
    return reply(200, {
      ...result.data,
      days,
      updated: new Date().toISOString(),
      enabled: process.env.NEXT_PUBLIC_GREETKIT_ANALYTICS === "true",
      catalogue: templates.map((t) => ({
        id: t.id,
        name: t.name,
        occasion: categoryName(t.category),
      })),
    });
  } catch {
    return reply(503);
  }
}
