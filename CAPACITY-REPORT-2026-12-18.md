# GreetKit capacity assessment — 18 December 2026

## Conclusion

The live deployment completed a bounded HTTP ramp up to **39.6 completed requests/second**, with **2,279/2,279 HTTP responses successful**. Independent full-browser runs with **1, 3 and 5 concurrent editors** also passed, including logo upload, text changes, preview, isolated visitor state and valid 1080 × 1080 PNG/JPEG downloads.

This establishes a measured lower bound, not a maximum user capacity. Five complete simultaneous editor sessions were directly verified. The HTTP test briefly reached **50 requests in flight**; those are requests, not 50 browser users. No server breaking point was sought or established.

A deliberately conditional planning model gives **about 115–192 active visitors** with staggered arrivals, a representative 62-request fresh journey, and average sessions lasting 3–5 minutes. That is an arithmetic estimate, not a certification that 192 fresh browsers can all arrive in the same second. For an initial launch, treat roughly **100 active visitors as a provisional planning target**, monitor actual arrivals/latency/usage, and validate larger bursts with distributed full-session testing before relying on them.

## Test conditions and bounds

- Target: `https://greetkit.vercel.app/`; owner-authorized read-only application traffic.
- HTTP run started at `2026-12-18T13:36:03.697Z`. Browser five-session report timestamp: `2026-12-18T13:42:06.021Z`.
- One Windows test machine/network; not a distributed or multi-region test.
- Five 30-second open-arrival stages: 1, 5, 10, 20 and 40 requests/second, with 10-second cooldowns between stages.
- HTTP bounds: 2,500 requests, a 250 MiB decoded-body budget checked between launches, 50 in-flight requests and 8-second individual timeouts. Already in-flight responses can finish after the byte budget is reached; the actual run stayed below it.
- Automatic stop conditions: HTTP 402/403/429; more than 5% failures in a recent window; recent p95 response time over 3 seconds; request/data budget exhaustion. No retries, firewall bypass, random cache-busting URLs or billing/settings changes.
- Request mix: homepage, gallery, category-filtered gallery, two editor shells, approved logo, original editor background, two JS chunks, CSS and an optimized template thumbnail. Chunk/image URLs came from an actual browser journey.
- Browser stages ran separately from the HTTP ramp to reduce local CPU contention. Every browser context had separate cookies and storage. A readiness barrier ensured all editors were simultaneously open and ready before preview/export began.

## HTTP results

Latency below includes network and complete response-body delivery as observed by the test machine. It is not server processing time, LCP or a Core Web Vitals measurement. Throughput uses the stage duration including the final responses draining.

| Target requests/s | Completed requests/s | Requests | HTTP errors | p95 full response | Peak in flight | Skipped slots |
| ----------------- | -------------------- | -------- | ----------- | ----------------- | -------------- | ------------- |
| 1                 | 1.02                 | 30       | 0           | 1,464 ms          | 2              | 0             |
| 5                 | 4.98                 | 150      | 0           | 760 ms            | 5              | 0             |
| 10                | 9.73                 | 300      | 0           | 936 ms            | 9              | 0             |
| 20                | 19.73                | 600      | 0           | 913 ms            | 16             | 0             |
| 40                | 39.60                | 1,199    | 0           | 760 ms            | 50             | 1             |

The highest stage sent 1,199 of its planned 1,200 requests. One slot was skipped at the client-side in-flight cap. Therefore the result is **39.6 completed requests/s**, not a perfect 40 requests/s result or proof of capacity above that rate.

Aggregate p50: **263 ms**; p95: **830 ms**; p99: **1,433 ms**. The longest response was **2,223 ms**. There were no throttling responses, timeouts, 4xx or 5xx responses in the HTTP run. No safety stop triggered.

Responses reported 2,277 `HIT`, one `PRERENDER` and one `MISS` cache status. This was overwhelmingly a warm-cache test (**99.91% HIT**), so it does not establish capacity during a large cold-cache deployment or image-transformation burst. A partial-prerendered response's cache header alone does not prove that no origin compute ran; account-side function telemetry was not available.

The HTTP run consumed **166.88 MiB of decoded response bodies**. This is not the billable Fast Data Transfer number: Vercel meters transmitted request/response bytes including headers and compression. Generator p95 event-loop delay was about 34 ms in the highest stage, and scheduling lag p95 about 14 ms. The cap/skipped-slot result is retained rather than counted as server success.

## Full-browser results

| Independent simultaneous sessions | Result   | What was verified                                                           |
| --------------------------------- | -------- | --------------------------------------------------------------------------- |
| 1                                 | Pass     | Homepage → gallery/filter → editor → text/logo changes → preview → PNG/JPEG |
| 3                                 | 3/3 pass | All editors ready together; isolated state; valid downloads                 |
| 5                                 | 5/5 pass | All editors ready together; isolated state; valid downloads                 |

Nine successful visitor journeys produced 18 valid exports. No failed application HTTP responses or uncaught page errors were observed in these completed runs. Browser sessions used a real decoded WebP fixture from the supplied original thumbnail collection. Files and drafts remained in isolated local browser contexts; no logo-upload endpoint was involved.

The instrumented three/five-session runs observed **61–63 actual network requests per fresh visitor**, median **62**, and mean encoded network transfer **1,125,732 bytes**, about **1.13 MB**. Revalidation/prefetch requests are included; blob preview/download bytes are local and excluded from server network counts. The journey browsed the initial gallery and Christmas category, not every template or device-size image variant.

In the five-session run, PNG preparation/download took about 2.1–2.8 seconds and JPEG about 1.1–1.8 seconds on the shared test machine. These timings include browser automation and local CPU contention; they are not a phone-performance guarantee or a server export latency metric. Exports run in visitors' browsers.

Two preliminary instrumentation runs were discarded: an exact category label did not include its count, and a Content field was queried while the Logo tab was open. Both script issues were corrected before the successful baseline and HTTP ramp. They were not counted as application capacity failures.

## Conditional user-count model

Use observed delivery throughput and the representative network-request count:

```text
39.595 completed requests/second ÷ 62 requests/fresh journey
≈ 0.639 fresh journeys/second ≈ 38.3 fresh journeys/minute

At an assumed average 3-minute visit: ≈ 115 active visitors
At an assumed average 5-minute visit: ≈ 192 active visitors
```

The assumptions matter: the load-test resource mix differs from a complete browser journey, arrivals are staggered, each visitor follows similar navigation, and the CDN stays warm. Users opening many templates, slow networks, bots, different viewport image variants, regional cold caches and simultaneous arrival spikes can change the result. Already-loaded editors can remain open without continuous server requests, so there is no fixed relationship between open tabs and requests/second.

## Vercel account limits and usage

The owner's Billing screenshot confirms an **active Hobby plan**. Usage figures below come from the supplied team Usage screenshots, whose visible date range is **18 November, 6am – 18 December, 6am**, labelled Last 30 Days. They are not a direct post-test account/API query and may exclude recent test traffic or dashboard reporting delay. Other projects can share the team's allowances.

| Resource              | Screenshot usage | Published Hobby allowance | Approximate used |
| --------------------- | ---------------- | ------------------------- | ---------------- |
| Fast Data Transfer    | 377.28 MB        | 100 GB                    | 0.38%            |
| Fast Origin Transfer  | 110.63 MB        | 10 GB                     | 1.11%            |
| CDN Requests          | 22.8K            | 1,000,000                 | 2.28%            |
| Image Transformations | 347              | 5,000                     | 6.94%            |
| Image Cache Reads     | 7.6K             | 300,000                   | 2.53%            |
| Image Cache Writes    | 2K               | 100,000                   | 2.00%            |

Source: [Vercel Hobby allowances](https://vercel.com/docs/plans/hobby), verified 18 December 2026. These are usage allowances, not simultaneous-user limits. Image cache accounting uses units; see [image optimisation pricing](https://vercel.com/docs/image-optimization/limits-and-pricing). A new image transformation is not the same thing as one visitor: cached variants can serve many visitors.

No limit warning is visible in the supplied screenshots. Function CPU, provisioned-memory and invocation usage were not visible, so their remaining headroom is not verified. No upgrade, paid feature or billing change was made.

The screenshot leaves approximately **977K CDN requests** in that rolling window before subsequent usage. At 62 requests per representative fresh journey, this is roughly **15,800 further journeys in a request-budget-only calculation**. This is not a guaranteed visitor allowance; other projects/resources and different usage patterns can bind earlier. Repeat visitors may use fewer network requests; browsing additional templates can use more.

At the measured 39.6 requests/second continuously, a full 1,000,000-request allowance represents only about **7 hours** of traffic, not a month of sustained activity at that rate. Short healthy bursts and a sustainable monthly budget are separate questions. Hobby limits apply to rolling usage; review the dashboard as traffic grows. See [CDN request/transfer metering](https://vercel.com/docs/manage-cdn-usage) and [usage-limit behaviour](https://vercel.com/docs/limits/fair-use-guidelines).

## Recommendation and outstanding limits

- The evidence supports a controlled initial launch with the current lightweight, browser-rendered editor. Use the provisional 100-active-visitor planning target only with the stated arrival/session assumptions; do not advertise a proven 100/200/1,000-user ceiling.
- Monitor actual requests, transfer, image usage, response latency and errors during promotion. Review the rolling Hobby budget before sustained high traffic; consider a suitable paid plan if actual usage requires it.
- For a contractual capacity commitment or a sudden large promotion, run a longer distributed test using the expected arrival burst, device mix, session lengths and template navigation, with account-side observability. This assessment deliberately did not exhaust service capacity.
- No application code, hosting settings, legal pages, template assets, dependencies or production deployment were changed for this assessment. Only local test scripts and this report were added.

## Evidence and rerun commands

- `artifacts/capacity-2026-12-18/http.json`: per-request HTTP results, safety caps, per-route summaries and stage metrics.
- `artifacts/capacity-2026-12-18/browser-1.json`, `browser-3.json`, `browser-5.json`: browser session results, network paths/bytes and export metadata.
- Downloaded PNG/JPEG evidence is retained in the same git-ignored artifact directory.
- `scripts/capacity-browser.mjs` and `scripts/capacity-http.mjs`: repeatable, explicitly gated test scripts with a fixed GreetKit target. Syntax checks and ESLint validation were run. Artifacts are dated to this assessment; archive them before a later rerun.

```sh
node scripts/capacity-browser.mjs --run --sessions=1
node scripts/capacity-http.mjs --run
node scripts/capacity-browser.mjs --run --sessions=3
node scripts/capacity-browser.mjs --run --sessions=5
```

Rerun only with authorization for this project and an appropriate request/transfer budget. Re-running consumes Vercel usage.
