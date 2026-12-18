import Link from "next/link";
import { Plus } from "lucide-react";
import { templates } from "@/data/templates";

const questions = [
  {
    question: "Is GreetKit free to use?",
    answer: (
      <>
        Yes. All {templates.length} templates are free to personalise and
        download, with no watermark or payment details required.
      </>
    ),
  },
  {
    question: "Do I need to register?",
    answer: (
      <>
        No account is needed. Choose a design and start editing. Drafts are
        saved in this browser, so use the same browser and device to return to
        your card.
      </>
    ),
  },
  {
    question: "Can I add my business logo?",
    answer: (
      <>
        Yes. Open the Logo tab and choose a PNG, JPEG, or WebP image up to 5 MB.
        Transparent PNGs work well. You can resize, move, replace, or remove
        your logo; its proportions are preserved.
      </>
    ),
  },
  {
    question: "What can I customise?",
    answer: (
      <>
        Edit your business name, greeting, message, and contact details. Adjust
        text fonts, colours, alignment, size, and position. The background
        artwork stays fixed so its original details remain intact.
      </>
    ),
  },
  {
    question: "What image quality will I get?",
    answer: (
      <>
        Every export is a crisp 1080 × 1080 pixel square, whatever your screen
        size. Choose PNG for the sharpest text or JPEG for a smaller file. Very
        small uploaded logos may look softer when enlarged.
      </>
    ),
  },
  {
    question: "How do I download and share my card?",
    answer: (
      <>
        Select Export, choose PNG or JPEG, then download. On mobile, use Open
        image and your browser’s Save Image or Share action if the download does
        not start. Your card is ready for social posts, messages, and email.
      </>
    ),
  },
  {
    question: "Can I use my card for my business?",
    answer: (
      <>
        The proposed{" "}
        <Link href="/licence">Commercial Usage Licence</Link> would let you
        share and print personalised cards for your business and create cards
        for paying clients. It would exclude selling or sharing templates and
        backgrounds on their own. Please wait for the approved licence before
        using a card commercially.
      </>
    ),
  },
];

export function FAQ() {
  return (
    <section
      id="faq"
      className="faq-section page-width"
      aria-labelledby="faq-heading"
    >
      <div>
        <h2 id="faq-heading">A few good questions.</h2>
        <p>Everything you need to get your good wishes out into the world.</p>
      </div>
      <div className="faq-list">
        {questions.map(({ question, answer }) => (
          <details key={question}>
            <summary>
              {question}
              <Plus size={18} aria-hidden="true" />
            </summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
