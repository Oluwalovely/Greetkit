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
    <LegalLayout
      title="Privacy Policy"
      updated={{ date: "2026-12-21", label: "21 December 2026" }}
    >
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
          We use optional, cookieless analytics with your consent to improve
          templates and find problems with the editor. Declining has no effect
          on making or downloading cards. If available, use the controls on this
          page to change your choice at any time. We honour Do Not Track and
          Global Privacy Control. If we can’t read your choice, analytics stay
          off.
        </p>
        <p>
          Your browser stores a yes or no preference in local storage. With
          permission, GreetKit sends an action type and, where relevant, the
          public template ID. We count homepage, gallery and editor views,
          editing starts, PNG and JPEG download requests, retries and types of
          errors. We don’t send your searches, text, logos, contact details or
          finished cards in analytics.
        </p>
        <p>
          We add each action to a daily total in Supabase. These counters
          contain no cookies, visitor IDs, IP addresses, device details,
          countries or referral sources. They can’t tell us how many different
          people visited. The private dashboard shows totals for up to 90 UTC
          days. Older totals are removed at the next daily cleanup.
        </p>
        <p>
          Turning analytics off stops future reporting. We can’t separate your
          contribution from a total. Earlier opt-in records with a random tab
          ID, time, device group, country and referral category expire after 90
          days at the next daily cleanup.
        </p>
        <p>
          Our providers may process requests outside Nigeria. Vercel receives
          technical request details as described above. Supabase hosts the
          counters in London and handles private administrator sign-in. A
          separate, short-lived cookie keeps the administrator signed in and is
          never used for visitor analytics.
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
