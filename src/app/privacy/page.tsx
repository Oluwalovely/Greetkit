import Link from "next/link";
import { LegalLayout } from "@/components/legal-layout";
import { pageMetadata } from "@/lib/site";
export const metadata = pageMetadata(
  "Privacy Policy",
  "How GreetKit handles local drafts, logos, downloads, and website requests.",
  "/privacy",
  true,
);

export default function PrivacyPage() {
  return (
    <LegalLayout title="Privacy Policy">
      <p>
        GreetKit is a free personal project based in Nigeria. You don’t need an
        account or payment details to make a card.
      </p>
      <section>
        <h2>Your card stays in your browser</h2>
        <p>
          The editor processes your logo, greeting and contact details on your
          device. It creates PNG and JPEG files there too. GreetKit doesn’t
          upload your card or logo to a server or send it to ChatGPT.
        </p>
        <p>
          Your browser saves a draft for each template, including edits, logo
          data and positioning. Drafts stay in this browser until replaced or
          cleared. They don’t sync across devices. If storage is full or
          blocked, download your card before closing the tab.
        </p>
      </section>
      <section>
        <h2>Clearing drafts on a shared device</h2>
        <p>
          Close other GreetKit tabs, select <strong>Clear saved drafts</strong>{" "}
          in the editor, then close the editor. The open card stays visible
          until you leave, and new edits can save it again. Resetting a design
          only affects the current card.
        </p>
        <p>
          You can also clear GreetKit’s site data in your browser. Neither
          option deletes files you’ve downloaded or shared.
        </p>
      </section>
      <section>
        <h2>What the website host receives</h2>
        <p>
          Vercel hosts GreetKit. To deliver pages and help protect the site,
          Vercel receives technical information such as your IP address, browser
          details, the addresses you request and the time of each request.
          Vercel may keep security and access logs. Retention depends on the
          service and its settings. See{" "}
          <a href="https://vercel.com/legal/privacy-notice">
            Vercel’s Privacy Notice
          </a>{" "}
          for more information.
        </p>
      </section>
      <section id="analytics">
        <h2>Optional analytics</h2>
        <p>
          When analytics are available, we ask for your consent before measuring
          visits. You can decline and use every card feature. Change your choice
          at the top of this page. We respect Do Not Track and Global Privacy
          Control signals. If tracking is blocked or unavailable, no choice is
          needed.
        </p>
        <p>
          With permission, the app measures visits to the homepage, gallery and
          editors, template choices, whether editing started, download requests,
          retries and error types. It groups activity by screen size, country
          supplied by our host and broad referral source. It never includes your
          searches, messages, contact fields, logos or finished images in these
          events.
        </p>
        <p>
          Your browser remembers your choice locally. A random identifier in
          session storage groups events within a tab. Turning analytics off
          stops new events. Supabase stores event records for up to 90 days plus
          the daily cleanup interval. GreetKit’s private dashboard shows totals
          and trends. Our analytics records exclude IP addresses and full
          referring URLs.
        </p>
      </section>
      <section>
        <h2>Your privacy rights</h2>
        <p>
          Depending on applicable law, you may request access to your personal
          data, ask for corrections or deletion, or object to certain uses. You
          can also lodge a complaint with the{" "}
          <a href="https://ndpc.gov.ng/">Nigeria Data Protection Commission</a>.
        </p>
      </section>
      <p>
        See also the <Link href="/terms">Terms of Use</Link>.
      </p>
    </LegalLayout>
  );
}
