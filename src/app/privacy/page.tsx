import Link from "next/link";
import { LegalLayout } from "@/components/legal-layout";
import { pageMetadata } from "@/lib/site";
export const metadata = pageMetadata(
  "Privacy Policy",
  "How GreetKit V1 handles local drafts, logos, downloads, and website requests.",
  "/privacy",
  true,
);

export default function PrivacyPage() {
  return (
    <LegalLayout title="Privacy Policy">
      <aside className="legal-review">
        <h2>Details awaiting owner review</h2>
        <p>
          The operator’s legal name, privacy contact, hosting-log retention,
          applicable privacy obligations, and any additional Vercel settings
          need owner confirmation. This page describes the current application;
          it is not a claim of legal compliance.
        </p>
      </aside>
      <section>
        <h2>Your cards stay in your browser</h2>
        <p>
          GreetKit V1 does not require an account, payment details, or
          registration. Greeting text and chosen logo files are processed in
          your browser. The application does not upload your card content or
          logo to an application server.
        </p>
      </section>
      <section>
        <h2>Local drafts and images</h2>
        <p>
          Your edits, positions, and logo data are saved in this browser’s
          IndexedDB storage, separately for each template. This lets you restore
          a draft on the same device and browser. Drafts are not synced between
          devices and can remain until replaced or cleared.
        </p>
        <p>
          Use Clear saved drafts in the editor to remove GreetKit’s saved drafts
          from this browser. Clearing site data in browser settings also removes
          them. Close other GreetKit tabs first, as they can create new drafts.
          The open card stays in memory and new edits save again. Reset design
          changes the open card; it is not a deletion of all saved drafts.
        </p>
      </section>
      <section>
        <h2>Downloads</h2>
        <p>
          PNG and JPEG images are created locally. Downloaded files are stored
          wherever you or your browser choose. Clearing a draft does not delete
          images already downloaded or shared elsewhere.
        </p>
      </section>
      <section>
        <h2>Website delivery and hosting</h2>
        <p>
          GreetKit is hosted on Vercel. Loading pages, fonts, artwork, and
          scripts sends ordinary website requests to the hosting infrastructure.
          These requests can include IP address, browser/device information,
          requested URLs, and request times. Hosting and security logs may be
          retained under the operator’s hosting configuration, which still needs
          confirmation.
        </p>
        <p>
          The application code currently includes no advertising, analytics
          integration, tracking cookies, or third-party font requests.
          Hosting-platform analytics, log access, and retention settings require
          separate owner verification. See{" "}
          <a
            href="https://vercel.com/legal/privacy-notice"
            target="_blank"
            rel="noreferrer"
          >
            Vercel’s Privacy Notice
          </a>{" "}
          for its practices.
        </p>
      </section>
      <section>
        <h2>Your choices</h2>
        <p>
          Avoid including sensitive personal information in greetings. On a
          shared device, clear saved drafts after use. If browser storage is
          blocked or full, the editor shows a notice; download your finished
          card before closing the tab.
        </p>
        <p>
          A public privacy contact and the process for exercising applicable
          rights must be supplied by the owner. Changes to data handling should
          be reflected here before new collection features are introduced.
        </p>
      </section>
      <p>
        See also the <Link href="/terms">Terms of Use</Link>.
      </p>
    </LegalLayout>
  );
}
