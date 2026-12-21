"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { choice, choose, track } from "@/lib/analytics/client";

export function Usage({ designs }: { designs: string[] }) {
  const path = usePathname();
  const last = useRef("");
  const [status, setStatus] = useState("");
  useEffect(() => {
    try {
      sessionStorage.removeItem("gk-visit");
    } catch {
      /* Legacy storage may be unavailable. */
    }
    const sync = () => {
      const current = choice();
      setStatus(current);
      if (current !== "yes") {
        last.current = "";
        return;
      }
      if (last.current === path) return;
      last.current = path;
      if (path === "/") track("home");
      else if (path === "/templates") track("gallery");
      else if (path.startsWith("/editor/") && designs.includes(path.slice(8)))
        track("editor", path.slice(8));
    };
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("gk-choice", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("gk-choice", sync);
    };
  }, [path, designs]);
  if (
    !status ||
    status === "blocked" ||
    !(
      path === "/privacy" ||
      ((path === "/" || path === "/templates") && status === "unset")
    )
  )
    return null;
  return (
    <aside className="usage-choice page-width" aria-label="Optional analytics">
      <p>
        <strong>
          Optional analytics
          {status === "yes" ? " are on" : status === "no" ? " are off" : ""}
        </strong>
        <br />
        May we count page views, template use, downloads and errors to improve
        GreetKit? No tracking cookies, visitor IDs or card content.{" "}
        {path !== "/privacy" && <Link href="/privacy">Privacy settings</Link>}
      </p>
      {status !== "no" && (
        <button className="button" onClick={() => choose(false)}>
          {status === "yes" ? "Turn off" : "No thanks"}
        </button>
      )}
      {status !== "yes" && (
        <button className="button primary" onClick={() => choose(true)}>
          Allow analytics
        </button>
      )}
    </aside>
  );
}
