"use client";
import { useState } from "react";
import {
  Activity,
  ArrowDownToLine,
  ChartNoAxesCombined,
  Download,
  LayoutGrid,
  LogOut,
  RefreshCw,
  Settings,
  UsersRound,
} from "lucide-react";
import {
  AreaChart,
  Area,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { Brand } from "@/components/brand";
import {
  summarize,
  csv,
  type Report,
  type Count,
} from "@/lib/analytics/report";

const tabs = [
  "Overview",
  "Visitors",
  "Templates",
  "Downloads",
  "Performance",
  "Settings",
] as const;
const icons = [
  ChartNoAxesCombined,
  UsersRound,
  LayoutGrid,
  Download,
  Activity,
  Settings,
];
const fmt = (n: number) => n.toLocaleString("en-GB");
function save(r: Report) {
  const url = URL.createObjectURL(
    new Blob([csv(r)], { type: "text/csv;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "greetkit-" + r.trend.at(-1)?.day + "-" + r.days + "d.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
function Bars({ title, items }: { title: string; items: Count[] }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <section className="gk-panel">
      <h2>{title}</h2>
      {!items.length && <p>No activity recorded in this period.</p>}
      {items.map((i) => (
        <div className="gk-bar" key={i.label}>
          <span>{i.label}</span>
          <strong>{fmt(i.value)}</strong>
          <div>
            <div style={{ width: (100 * i.value) / max + "%" }} />
          </div>
        </div>
      ))}
    </section>
  );
}
const day = (s: string) =>
  new Date(s + "T00:00:00Z").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
function Trend({ r }: { r: Report }) {
  return (
    <section className="gk-panel gk-wide">
      <h2>Visits and downloads</h2>
      <p className="gk-key">
        <span>Visits</span>
        <span>Downloads</span>
      </p>
      {r.visits === 0 ? (
        <p className="gk-empty">
          No consenting visits yet for this period. Activity will appear here as
          it comes in.
        </p>
      ) : (
        <ResponsiveContainer width="100%" height={245}>
          <AreaChart
            data={r.trend}
            margin={{ top: 15, right: 20, left: -18, bottom: 0 }}
          >
            <defs>
              <linearGradient id="gkFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#6546db" stopOpacity={0.22} />
                <stop offset="100%" stopColor="#6546db" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="#eeeaf4" />
            <XAxis
              dataKey="day"
              tickFormatter={day}
              minTickGap={28}
              tickLine={false}
              axisLine={false}
            />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
            <Tooltip labelFormatter={(s) => day(String(s))} />
            <Area
              name="Visits"
              dataKey="visits"
              stroke="#6546db"
              fill="url(#gkFill)"
              strokeWidth={2.5}
              isAnimationActive={false}
            />
            <Area
              name="Downloads"
              dataKey="downloads"
              stroke="#ae6100"
              fill="none"
              strokeWidth={2}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </section>
  );
}
function country(code: string) {
  if (code === "ZZ") return "Unknown";
  return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code;
}
export default function Dashboard({
  report: r,
  changeDays,
  refresh,
  logout,
}: {
  report: Report;
  changeDays: (days: number) => void;
  refresh: () => void;
  logout: () => void;
}) {
  const [tab, setTab] = useState<(typeof tabs)[number]>("Overview");
  const { rows, sum, downloads, conversion, occasions } = summarize(r);
  const errors = sum("render") + sum("failed") + sum("preview");
  const stages = ["home", "gallery", "editor", "edit"].map((key, i) => ({
    label: ["Homepage", "Gallery", "Editor", "Edited a card"][i],
    value: r.stages.find((s) => s.label === key)?.value ?? 0,
  }));
  const overview = tab === "Overview";
  const metrics = [
    ["Visits", fmt(r.visits)],
    ["Cards edited", fmt(rows.reduce((s, t) => s + t.edits, 0))],
    ["Downloads", fmt(downloads)],
    ["Conversion", conversion.toFixed(1) + "%"],
  ];
  const breakdown = (category: string) =>
    r.dimensions
      .filter((i) => i.category === category)
      .map((i) => ({
        ...i,
        label: category === "Countries" ? country(i.label) : i.label,
      }));
  return (
    <>
      <header>
        <Brand />
        <span>Analytics</span>
        <button className="button" onClick={logout}>
          <LogOut size={16} /> Sign out
        </button>
      </header>
      <div className="gk-shell">
        <nav aria-label="Reports">
          {tabs.map((item, i) => {
            const Icon = icons[i];
            return (
              <button
                key={item}
                aria-pressed={item === tab}
                onClick={() => setTab(item)}
              >
                <Icon size={17} />
                {item}
              </button>
            );
          })}
        </nav>
        <div className="gk-content">
          <div className="gk-heading">
            <div>
              <h1>{tab}</h1>
              <p>
                {day(r.trend[0].day)} – {day(r.trend[r.trend.length - 1].day)} ·
                UTC
              </p>
            </div>
            <div>
              <select
                aria-label="Reporting period"
                value={r.days}
                onChange={(e) => changeDays(Number(e.target.value))}
              >
                {[7, 30, 90].map((n) => (
                  <option key={n} value={n}>
                    Last {n} days
                  </option>
                ))}
              </select>
              <button
                aria-label="Refresh data"
                className="button"
                onClick={refresh}
              >
                <RefreshCw size={16} />
              </button>
              <button className="button primary" onClick={() => save(r)}>
                <ArrowDownToLine size={16} />
                Export CSV
              </button>
            </div>
          </div>
          {!r.enabled && (
            <p role="status">
              Collection is off. Reports include previously recorded activity
              only.
            </p>
          )}
          {overview && (
            <div className="gk-metrics">
              {metrics.map(([name, value]) => (
                <section key={name}>
                  <h2>{name}</h2>
                  <strong>{value}</strong>
                </section>
              ))}
            </div>
          )}
          <div className="gk-grid">
            {(overview || tab === "Visitors" || tab === "Downloads") && (
              <Trend key={r.days} r={r} />
            )}
            {overview && (
              <>
                <Bars
                  title="Visits by stage"
                  items={[
                    ...stages,
                    { label: "Started a download", value: r.converted },
                  ]}
                />
                <Bars
                  title="Top designs by downloads"
                  items={rows
                    .filter((t) => t.downloads > 0)
                    .slice(0, 5)
                    .map((t) => ({ label: t.name, value: t.downloads }))}
                />
              </>
            )}
            {tab === "Visitors" && (
              <>
                {["Devices", "Sources", "Countries"].map((k) => (
                  <Bars key={k} title={k} items={breakdown(k)} />
                ))}
                <Bars
                  title="Activity"
                  items={[
                    { label: "Visits", value: r.visits },
                    { label: "Page views", value: r.views },
                  ]}
                />
              </>
            )}
            {tab === "Downloads" && (
              <>
                <Bars
                  title="Download requests"
                  items={[
                    { label: "PNG", value: sum("png") },
                    { label: "JPEG", value: sum("jpeg") },
                    { label: "Download again", value: sum("retries") },
                  ]}
                />
                <Bars title="Downloads by occasion" items={occasions} />
              </>
            )}
            {tab === "Performance" && (
              <>
                <Bars
                  title="Editor errors"
                  items={[
                    { label: "Rendering", value: sum("render") },
                    { label: "Preview", value: sum("preview") },
                    { label: "Export", value: sum("failed") },
                  ]}
                />
                <Bars
                  title="Affected designs"
                  items={rows
                    .filter((t) => t.render + t.failed + t.preview > 0)
                    .map((t) => ({
                      label: t.name,
                      value: t.render + t.failed + t.preview,
                    }))}
                />
                <p>
                  {errors} reported errors across {fmt(sum("opens"))} editor
                  views.
                </p>
              </>
            )}
            {(tab === "Templates" || tab === "Downloads" || overview) && (
              <section className="gk-panel gk-wide">
                <h2>
                  {overview ? "Most downloaded templates" : "Template activity"}
                </h2>
                <div
                  className="gk-scroll"
                  tabIndex={0}
                  role="region"
                  aria-label="Template activity"
                >
                  <table>
                    <thead>
                      <tr>
                        {[
                          "Template",
                          "Opens",
                          "Edited",
                          "PNG",
                          "JPEG",
                          "Downloads",
                        ].map((h) => (
                          <th key={h}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {(overview
                        ? rows.filter((t) => t.downloads > 0).slice(0, 5)
                        : rows
                      ).map((t) => (
                        <tr key={t.id}>
                          <th scope="row">
                            <a href={"/editor/" + t.id}>{t.name}</a>
                            <small>{t.occasion}</small>
                          </th>
                          {[t.opens, t.edits, t.png, t.jpeg, t.downloads].map(
                            (n, i) => (
                              <td key={i}>{fmt(n)}</td>
                            ),
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {overview && !downloads && <p>No downloads in this period.</p>}
                {overview && (
                  <button
                    className="button"
                    onClick={() => setTab("Templates")}
                  >
                    View all templates
                  </button>
                )}
              </section>
            )}
            {tab === "Templates" && (
              <Bars title="Downloads by occasion" items={occasions} />
            )}
            {tab === "Settings" && (
              <section className="gk-panel gk-wide">
                <h2>Collection and privacy</h2>
                <p>
                  Collection is{" "}
                  {r.enabled ? "enabled for visitors who opt in" : "disabled"}.
                  Change this with the deployment setting
                  NEXT_PUBLIC_GREETKIT_ANALYTICS and rebuild.
                </p>
                <p>
                  Access is limited to the designated Supabase account. Reports
                  use UTC days. Events expire after 90 days at the next daily
                  cleanup.
                </p>
                <p>
                  Visits are browser tab sessions. Screens are grouped by width.
                  Countries come from Vercel when available. Missing referrals
                  count as direct traffic.
                </p>
                <a href="/privacy#analytics">Privacy settings</a>
              </section>
            )}
          </div>
          <footer>
            Updated {new Date(r.updated).toLocaleTimeString("en-GB")} ·
            Refreshes every minute. Only consenting visits count. Stages overlap
            and can be skipped. Edited cards count once per template per visit.
            Conversion is the share of visits with a PNG or JPEG request.
            Downloads exclude retries and do not confirm a file was saved.
          </footer>
        </div>
      </div>
    </>
  );
}
