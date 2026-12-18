import { templates } from "@/data/templates";
import Link from "next/link";
import { LegalLayout } from "@/components/legal-layout";
import { pageMetadata } from "@/lib/site";
export const metadata = pageMetadata(
  "Terms of Use",
  "Current GreetKit functionality, responsible use, artwork rights, and items awaiting owner review.",
  "/terms",
  true,
);

export default function TermsPage() {
  return (
    <LegalLayout title="Terms of Use">
      <aside className="legal-review">
        <h2>Details awaiting owner review</h2>
        <p>
          The operator’s legal name, contact details and applicable jurisdiction
          still need confirmation. The proposed licence for finished cards
          awaits approval and confirmation of the operator’s artwork rights.
        </p>
      </aside>
      <section>
        <h2>The current service</h2>
        <p>
          GreetKit V1 lets you choose a greeting template, edit its text and
          business branding, add a logo, and export a square PNG or JPEG.
          All {templates.length} templates are free to edit and download, with no
          registration, subscription, payment, or watermark.
        </p>
      </section>
      <section>
        <h2>Your content and permissions</h2>
        <p>
          Only add logos, business names, messages, or other material you have
          permission to use. You are responsible for checking your content,
          contact details, and intended recipients before sharing. Do not use
          the service to impersonate another business, infringe others’ rights,
          or create unlawful or misleading material.
        </p>
      </section>
      <section>
        <h2>Template artwork and commercial use</h2>
        <p>
          The draft{" "}
          <Link href="/licence">Commercial Usage Licence</Link> forms part of
          these draft terms. It would allow you to share and print personalised
          cards for your business and create finished cards for paying clients.
          It would prohibit resale or redistribution of standalone backgrounds
          and editable templates. Commercial permission takes effect only when
          the approved licence is published with an effective date.
        </p>
        <p>
          You retain your rights in your logos and text. The backgrounds were
          created using ChatGPT and may resemble other designs. GreetKit does
          not promise exclusivity or trademark clearance.
        </p>
      </section>
      <section>
        <h2>Drafts, downloads, and availability</h2>
        <p>
          Drafts are local to your browser and can be lost if storage is
          cleared, unavailable, or full. Keep downloaded copies of work you want
          to retain. Export resolution is 1080 × 1080 pixels; appearance of
          installed card fonts can vary by device, and enlarging a small
          uploaded logo can reduce sharpness.
        </p>
        <p>
          The application can change or become temporarily unavailable. No
          uninterrupted-availability commitment has been established. Any
          further warranties, liability terms, governing law, dispute
          procedures, and required consumer protections need owner/legal review
          rather than assumed restrictions.
        </p>
      </section>
      <section>
        <h2>Privacy and future changes</h2>
        <p>
          Read the <Link href="/privacy">Privacy Policy</Link> for local storage
          and hosting-request information. Any future accounts, payments, cloud
          storage, or expanded data collection will need updated notices and
          terms before use.
        </p>
      </section>
    </LegalLayout>
  );
}
