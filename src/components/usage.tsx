"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { choice, choose, track } from "@/lib/analytics/client";

export function Usage() {
  const path = usePathname();
  const last = useRef("");
  const [status, setStatus] = useState("");
  useEffect(() => {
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
      else if (path.startsWith("/editor/")) track("editor", path.slice(8));
    };
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("gk-choice", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("gk-choice", sync);
    };
  }, [path]);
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
        Help improve GreetKit by sharing how you use templates and downloads.
        Your card content stays private.{" "}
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
