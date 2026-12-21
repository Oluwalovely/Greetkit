# GreetKit analytics

The private dashboard is at /admin. There is no public registration. The dashboard shows no sample figures. Without a connection the reporting endpoint returns 503. Without permission it returns 401. Collection defaults to off.

## First connection

1. Sign in at [Supabase](https://supabase.com/dashboard) and create a dedicated project named greetkit in your organisation. Pick a region appropriate for your data handling requirements. Check the plan before creating it. Save the database password in a password manager. The app does not need that password.
2. In the SQL editor, run the [base migration](supabase/migrations/20261221082212_greetkit.sql) and [event ID migration](supabase/migrations/20261221082248_analytics_event_id.sql) in order on a new database. Both have already been applied to the GreetKit project. The base migration creates a private table, restricted reporting and recording functions, and a scheduled cleanup. Confirm the greetkit-retention job is active in [Supabase Cron](https://supabase.com/docs/guides/cron/quickstart). Never enable collection without retention in place.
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
- Before activating production, review the privacy notice, operator contact, processor location and retention settings. Configure request limits for POST /api/admin and /api/analytics at the hosting edge. Supabase authentication limits and the per-visit recording guard are not a substitute for an edge limit. Visitor-submitted counts can be blocked or fabricated and are unsuitable for billing.
- Records are grouped using a random tab session ID. Session storage can survive reloads or be copied by duplicated tabs. Device groups use screen width. Missing country data appears as Unknown. Direct traffic includes referrals withheld by browsers. Stages can overlap or be skipped. Edited cards count distinct template/session pairs. Download requests exclude retries and do not measure completed device saves.
- Events older than 90 days are deleted at the next daily cleanup. Reports cover 7, 30 or 90 UTC calendar days, including today. The settings panel is read-only. To stop collection, disable the build flag and redeploy. To remove admin access, change the allowed UUID and redeploy or disable the account in Supabase.
