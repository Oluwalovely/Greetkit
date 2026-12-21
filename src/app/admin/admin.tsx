"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { LockKeyhole, ArrowRight } from "lucide-react";
import { Brand } from "@/components/brand";
import type { Report } from "@/lib/analytics/report";
const Dashboard = dynamic(() => import("./dashboard"), {
  loading: () => <p role="status">Opening dashboard…</p>,
});
type State = "loading" | "signin" | "setup" | "error";
export function Admin() {
  const [state, setState] = useState<State>("loading");
  const [report, setReport] = useState<Report>();
  const [days, setDays] = useState(30);
  const [nonce, setNonce] = useState(0);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  function refresh() {
    setNonce((n) => n + 1);
  }
  useEffect(() => {
    const ctrl = new AbortController();
    async function load() {
      try {
        const r = await fetch("/api/admin?days=" + days, {
          cache: "no-store",
          signal: ctrl.signal,
        });
        if (ctrl.signal.aborted) return;
        if (!r.ok) {
          setReport(undefined);
          setState(
            r.status === 401 ? "signin" : r.status === 503 ? "setup" : "error",
          );
          return;
        }
        const data: Report = await r.json();
        if (!ctrl.signal.aborted) {
          setReport(data);
          setMessage("");
        }
      } catch {
        if (!ctrl.signal.aborted) {
          setReport(undefined);
          setState("error");
        }
      }
    }
    void load();
    const timer = setInterval(check, 60000);
    function check() {
      if (document.visibilityState === "visible") void load();
    }
    document.addEventListener("visibilitychange", check);
    return () => {
      ctrl.abort();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [days, nonce]);
  async function auth(
    body:
      | { logout: true }
      | {
          email: FormDataEntryValue | null;
          password: FormDataEntryValue | null;
        },
  ) {
    setPending(true);
    setMessage("");
    try {
      const r = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!r.ok) {
        setMessage(
          "logout" in body
            ? "Sign-out failed. Please retry."
            : r.status === 429
              ? "Too many attempts. Try again later."
              : "Unable to sign in. Check your administrator credentials.",
        );
        return;
      }
      setState("loading");
      setReport(undefined);
      refresh();
    } catch {
      setMessage("Connection failed. Please try again.");
    } finally {
      setPending(false);
    }
  }
  return (
    <main id="main-content" tabIndex={-1} className="gk-admin">
      {report ? (
        <>
          <Dashboard
            report={report}
            refresh={refresh}
            changeDays={setDays}
            logout={() => void auth({ logout: true })}
          />
          {message && <p role="alert">{message}</p>}
        </>
      ) : (
        <section className="gk-access">
          <Brand />
          <div className="gk-lock">
            <LockKeyhole size={22} />
          </div>
          <h1>Private analytics</h1>
          {state === "loading" ? (
            <p role="status">Checking access…</p>
          ) : state === "signin" ? (
            <>
              <p>Sign in with your GreetKit administrator account.</p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const fields = new FormData(e.currentTarget);
                  void auth({
                    email: fields.get("email"),
                    password: fields.get("password"),
                  });
                }}
              >
                <label>
                  Email address
                  <input
                    required
                    type="email"
                    name="email"
                    autoComplete="username"
                  />
                </label>
                <label>
                  Password
                  <input
                    required
                    type="password"
                    name="password"
                    autoComplete="current-password"
                  />
                </label>
                <button className="button primary" disabled={pending}>
                  {pending ? "Signing in…" : "Sign in"}
                  <ArrowRight size={17} />
                </button>
                {message && <p role="alert">{message}</p>}
              </form>
            </>
          ) : (
            <>
              <p role="status">
                {state === "setup"
                  ? "Administrator access is unavailable. Check the Supabase connection and owner configuration."
                  : "Couldn’t load analytics. Check your connection and database setup."}
              </p>
              <button className="button" onClick={refresh}>
                Try again
              </button>
            </>
          )}
        </section>
      )}
    </main>
  );
}
