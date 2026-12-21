import "server-only";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export const cookie = "gk_admin";
export function config() {
  const url = process.env.SUPABASE_URL,
    key = process.env.SUPABASE_PUBLISHABLE_KEY,
    secret = process.env.SUPABASE_SECRET_KEY,
    owner = process.env.GREETKIT_ADMIN_ID;
  if (!url || !key || !secret || !owner) return null;
  const client = (token: string) =>
    createClient(url, token, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      global: {
        fetch: (input, init) =>
          fetch(input, {
            ...init,
            cache: "no-store",
            signal: AbortSignal.timeout(8000),
          }),
      },
    });
  return { owner, auth: client(key).auth, db: client(secret) };
}
export function reply(status: number, body: unknown = null) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
export async function readBody(req: NextRequest) {
  if (
    // Next normalises loopback IPs to localhost. Preserve the actual request host.
    req.headers.get("origin") !==
      req.nextUrl.protocol + "//" + req.headers.get("host") ||
    req.headers.get("content-type")?.split(";")[0] !== "application/json"
  )
    return;
  const size = Number(req.headers.get("content-length"));
  if (size > 1024 || !req.body) return;
  const reader = req.body.getReader();
  const buffer = new Uint8Array(1024);
  let offset = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (value.byteLength + offset > buffer.length) {
        await reader.cancel();
        return;
      }
      buffer.set(value, offset);
      offset += value.byteLength;
    }
    return JSON.parse(new TextDecoder().decode(buffer.subarray(0, offset)));
  } catch {
    return undefined;
  }
}
