import { templates } from "@/data/templates";
import Link from "next/link";
import { LegalLayout } from "@/components/legal-layout";
import { pageMetadata } from "@/lib/site";
export const metadata = pageMetadata(
  "Terms of Use",
  "How to use GreetKit, personalise cards for clients and keep your work safe.",
  "/terms",
  true,
);

export default function TermsPage() {
  return (
    <LegalLayout title="Terms of Use">
      <p>
        GreetKit is a free personal project independently maintained in Nigeria.
        All {templates.length} templates are free to edit and download without
        an account, payment or watermark.
      </p>
      <section>
        <h2>Using your cards</h2>
        <p>
          You can share and print personalised cards, promote your business
          and make finished cards for paying clients. Don’t sell or share the
          templates or backgrounds on their own. The{" "}
          <Link href="/licence">Commercial Usage Licence</Link> is part of
          these terms and explains which designs and uses it covers.
        </p>
      </section>
      <section>
        <h2>What you add</h2>
        <p>
          You keep your rights in your logos and messages. Only add content
          you have permission to use. Don’t impersonate others, infringe their
          rights or create unlawful or misleading material.
        </p>
      </section>
      <section>
        <h2>Before you share</h2>
        <p>
          Check names, contact details and image quality before sharing or
          printing. Exports are 1080 × 1080 pixel PNG or JPEG files. Fonts can
          vary by device, and small logos can look blurry when enlarged.
        </p>
        <p>
          Download a copy of anything you want to keep. The service may change
          or become unavailable, and clearing browser storage can erase drafts.
          See the <Link href="/privacy">Privacy Policy</Link> for how to
          manage your saved work.
        </p>
      </section>
    </LegalLayout>
  );
}
