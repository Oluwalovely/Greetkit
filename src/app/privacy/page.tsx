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
        GreetKit is a free personal project based in Nigeria. You don’t need
        an account or payment details to make a card.
      </p>
      <section>
        <h2>Your card stays in your browser</h2>
        <p>
          The editor processes your logo, greeting and contact details on
          your device. It creates PNG and JPEG files there too. GreetKit
          doesn’t upload your card or logo to a server or send it to ChatGPT.
        </p>
        <p>
          Your browser saves a draft for each template, including edits, logo
          data and positioning. Drafts stay in this browser until replaced or
          cleared. They don’t sync across devices. If storage is full or blocked,
          download your card before closing the tab.
        </p>
      </section>
      <section>
        <h2>Clearing drafts on a shared device</h2>
        <p>
          Close other GreetKit tabs, select <strong>Clear saved drafts</strong>
          {" "}in the editor, then close the editor. The open card stays visible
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
        <p>
          The GreetKit app doesn’t include advertising, tracking cookies or
          analytics tools.
        </p>
      </section>
      <section>
        <h2>Your privacy rights</h2>
        <p>
          Depending on applicable law, you may request access to your personal
          data, ask for corrections or deletion, or object to certain uses.
          You can also lodge a complaint with the{" "}
          <a href="https://ndpc.gov.ng/">Nigeria Data Protection Commission</a>.
        </p>
      </section>
      <p>
        See also the <Link href="/terms">Terms of Use</Link>.
      </p>
    </LegalLayout>
  );
}
