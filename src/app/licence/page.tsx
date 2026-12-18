import Link from "next/link";
import { LegalLayout } from "@/components/legal-layout";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata(
  "Commercial Usage Licence",
  "How you and your clients may use finished GreetKit cards in print, online and in business communications.",
  "/licence",
  true,
);

// Keep the scope of this version fixed when the gallery changes.
const coveredDesigns = [
  "African Celebration",
  "Art Deco 2027",
  "Blooming Month",
  "Bright Days Ahead",
  "Candlelight",
  "Candy Cane",
  "Champagne Toast",
  "Crimson Noel",
  "Electric Countdown",
  "Emerald Christmas",
  "Evergreen Wreath",
  "Festive Geometry",
  "Fresh Start",
  "Gingerbread Joy",
  "Golden Beginnings",
  "Golden Noel",
  "Jubilee",
  "Midnight 2027",
  "New Horizons",
  "Nordic Pine",
  "Olive and Gold",
  "Retro Christmas",
  "Silent Night",
  "Silver Celebration",
  "Thank You Kindly",
  "Velvet Season",
  "White Christmas",
  "Winter Wishes",
  "With Gratitude",
  "You Make Us Better",
];

export default function LicencePage() {
  return (
    <LegalLayout title="Commercial Usage Licence">
      <aside className="legal-review">
        <h2>Draft for owner review</h2>
        <p>
          This proposal takes effect only after the operator confirms the rights
          to the artwork and publishes an approved version with an effective date.
        </p>
      </aside>
      <section>
        <h2>What you can do with a finished card</h2>
        <p>
          To the extent GreetKit holds the necessary rights, GreetKit grants you
          a worldwide, non-exclusive, royalty-free licence to personalise the
          designs listed below and use the finished cards for personal or
          commercial purposes. A finished card is a PNG or JPEG you export with
          your own message or branding, or a printed copy of that design.
        </p>
        <p>
          You may email cards to customers, post them on social media, use them
          in advertising and print them for distribution. You may give a printer
          the finished file to make copies for you.
        </p>
      </section>
      <section>
        <h2>Work for clients</h2>
        <p>
          You may charge a client to create a personalised card and deliver the
          finished file or printed copies. Your client may share, print and use
          that card in their own business under the same conditions. You can give your
          client a link to this licence when you deliver the card.
        </p>
      </section>
      <section>
        <h2>Restrictions on templates and backgrounds</h2>
        <p>
          You may not sell, share or repackage the editable templates, template
          files or standalone backgrounds, even for free. This includes removing
          the text to offer a blank background or adding the artwork to another
          template library. This licence gives no permission to use GreetKit’s
          logo or suggest that GreetKit endorses you or your client.
        </p>
      </section>
      <section>
        <h2>Your content and the artwork</h2>
        <p>
          You keep your rights in the material you add. Make sure you have
          permission to use each logo, message and other contribution for its
          intended purpose, including any client work.
        </p>
        <p>
          The backgrounds were created using ChatGPT. Others may receive similar
          artwork. GreetKit does not guarantee exclusivity or trademark clearance.
          This licence covers only rights GreetKit can grant and does not limit
          rights you already have under applicable law.
        </p>
      </section>
      <section>
        <h2>All {coveredDesigns.length} covered templates</h2>
        <p>{coveredDesigns.join(", ")}.</p>
        <p>
          Read this licence together with the{" "}
          <Link href="/terms">Terms of Use</Link>.
        </p>
      </section>
    </LegalLayout>
  );
}
