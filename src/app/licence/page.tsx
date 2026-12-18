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
      <p>
        You can use personalised cards for yourself, your business and paying
        clients. This licence applies from the date this version is published.
      </p>
      <section>
        <h2>Sharing and printing cards</h2>
        <p>
          GreetKit’s creator gives you a worldwide, non-exclusive, royalty-free
          licence to personalise the designs below and use finished cards for
          personal or commercial purposes. A finished card is a PNG or JPEG
          with your own message or branding, or a print of that card.
        </p>
        <p>
          You can email cards to customers, post them on social media, use them
          in adverts and send the finished files to a printer for distribution.
        </p>
      </section>
      <section>
        <h2>Paid client work</h2>
        <p>
          You can charge for creating personalised cards and deliver finished
          files or prints to clients. Your clients can share, print and promote
          their business with those cards under the same conditions.
        </p>
      </section>
      <section>
        <h2>What you can’t redistribute</h2>
        <p>
          Don’t sell, share or repackage editable templates, template files or
          standalone backgrounds, even for free. For example, you can sell a
          personalised New Year card to a client, but you can’t remove the
          message and offer the background in a design pack.
        </p>
        <p>
          This licence gives you no right to use GreetKit’s logo or suggest
          that GreetKit endorses you or your client.
        </p>
      </section>
      <section>
        <h2>Rights in the artwork</h2>
        <p>
          You keep your rights in the material you add. Only use logos, text
          and other content you have permission to use for your intended purpose.
        </p>
        <p>
          The backgrounds were created using ChatGPT. Others may have similar
          designs. Don’t claim exclusive rights to the artwork. GreetKit can’t
          guarantee trademark clearance. This licence covers only rights the
          creator can grant and preserves your rights under applicable law.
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
