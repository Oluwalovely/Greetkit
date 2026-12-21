# GreetKit analytics

The private dashboard is at /admin. There is no public registration. The dashboard shows no sample figures. Without a connection the reporting endpoint returns 503. Without permission it returns 401. Collection defaults to off.

## First connection

1. Sign in at [Supabase](https://supabase.com/dashboard) and create a dedicated project named greetkit in your organisation. Pick a region appropriate for your data handling requirements. Check the plan before creating it. Save the database password in a password manager. The app does not need that password.
2. Apply all SQL files under supabase/migrations in timestamp order. The GreetKit production project has all three migrations applied.
3. In Authentication, disable public signups. Create one confirmed email/password user for yourself. Copy that user's UUID from Users. This is a separate admin login from your Supabase dashboard login. Use a strong unique password.
4. Get the project URL and API keys from the project dashboard. Set the values below in the GreetKit project's Vercel environment settings. Use separate credentials for non-production testing. For local use, put local settings in .env.local, which Git ignores.

| Name | Value |
| --- | --- |
| SUPABASE_URL | Project API URL beginning with https |
| SUPABASE_PUBLISHABLE_KEY | Project publishable key for signing in |
| SUPABASE_SECRET_KEY | Server-only secret key for database calls |
| GREETKIT_ADMIN_ID | Confirmed Auth user's UUID |
| NEXT_PUBLIC_GREETKIT_ANALYTICS | true to enable the consent controls and event collection, false to disable |

Never share credentials in chat or put secrets in a public variable. The [secret key](https://supabase.com/docs/guides/getting-started/api-keys) is privileged. Keep it in server-side configuration only. Redeploy after changing settings. On localhost, restart the dev server after edits. The public flag is set at build time.

## Verify before opening collection

- Use a fresh private window. Open /admin. It should ask you to sign in. Verify the report endpoint denies unauthenticated requests. The application checks your Auth user ID with Supabase on every report request. The HTTP-only cookie is limited to the admin API and expires within an hour. Sign out on shared devices.
- Run a staging test with collection enabled. Decline analytics and verify no event requests appear. Use the Privacy Policy to opt in, open a template, edit a greeting and export a PNG. Refresh the dashboard. Confirm the download and use the CSV button. Turn analytics off from Privacy and check requests stop.
- Before activating production, review the privacy notice, operator contact, processor location and retention settings. Configure request limits for POST /api/admin and /api/analytics at the hosting edge. The new counters have no per-visit rate guard. Counts can be blocked or fabricated and are unsuitable for billing.
- Repeat page views count separately. Edit starts count the first draft change per editor opening. Download requests exclude retries and do not measure completed device saves. There is no visitor or conversion metric. A zero can mean nobody opted in.
- Reports cover 7, 30 or 90 UTC calendar days, including today. Disable the public flag and rebuild to stop collection. Change the allowed UUID and redeploy or disable the account in Supabase to revoke access.

## Upgrading the existing installation

Apply [daily analytics](supabase/migrations/20261221121355_daily_analytics.sql) once immediately before deploying the matching app. Verify both greetkit-retention and greetkit-daily-retention in [Supabase Cron](https://supabase.com/docs/guides/cron/quickstart). Never enable collection without retention. The first job expires old events after 90 days, the second removes totals outside the last 90 UTC days. Test [the rollback-only checks](supabase/tests/daily_counts.sql) on an empty migrated test database.

Older servers now increment counters even when they send a tab ID. The old dashboard reads only legacy records. Refresh open clients after deployment because the new endpoint rejects older payloads. The new report combines legacy counts and new totals without copying identifiers. Do not restore individual tracking as a rollback. Disable collection and redeploy if necessary.

## Nigeria privacy review

[NDPC GAID Article 19](https://ndpc.gov.ng/wp-content/uploads/2025/03/NDP-ACT-GAID-2025-MARCH-20TH.pdf#page=24) addresses cookie-like personal data tracking. Analytics are optional. No exemption for this request flow has been verified. Keep affirmative consent, respect saved refusals and privacy signals, and allow withdrawal on /privacy. Only the yes/no preference is stored for analytics. No IP address or other identifier is used to group actions. Hosting requests still expose technical data to the host.

Before changing the lawful basis, review [Article 26 and Schedule 8](https://ndpc.gov.ng/wp-content/uploads/2025/03/NDP-ACT-GAID-2025-MARCH-20TH.pdf#page=30) and document any legitimate interest assessment. This alone does not override Article 19. Before release confirm the operator identity and contact for rights requests, evidence of consent, provider contracts, log retention and any international transfer safeguards under [Nigeria Data Protection Act sections 27 and 41–42](https://ndpc.gov.ng/wp-content/uploads/2024/03/Nigeria_Data_Protection_Act_2023.pdf). Do not assume that a server location or analytics opt-in alone resolves transfer obligations.
