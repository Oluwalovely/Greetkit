import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Check,
  Download,
  Layers,
  Palette,
  Sparkles,
  Zap,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { Brand } from "@/components/brand";
import { templates } from "@/data/templates";
export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" tabIndex={-1}>
        <section className="hero page-width">
          <div className="hero-copy">
            <h1>
              Good wishes.
              <br />
              Great <span>impressions.</span>
            </h1>
            <p>
              Create beautiful, branded greeting cards that make your customers
              feel remembered.
            </p>
            <Link href="/templates" className="button primary large">
              Create a greeting card <ArrowRight size={20} />
            </Link>
            <div className="hero-checks">
              <span>
                <Check />
                Free to create
              </span>
              <span>
                <Check />
                No sign-up needed
              </span>
              <span>
                <Check />
                Made for your business
              </span>
            </div>
          </div>
          <div
            className="hero-cards"
            aria-label="Explore our three greeting card designs"
          >
            {templates.slice(0, 3).map((template, index) => (
              <Link
                key={template.id}
                className={`hero-card hero-card-${index}`}
                href={`/editor/${template.id}`}
                aria-label={`Create a ${template.name} card`}
              >
                <Image
                  src={template.thumbnail}
                  alt={template.name}
                  width={540}
                  height={540}
                  priority
                />
              </Link>
            ))}
          </div>
        </section>
        <section className="benefits">
          <div className="page-width benefits-inner">
            <div>
              <Sparkles />
              <p>
                <strong>Branded for your business</strong>
                <span>Your logo, your words, your signature.</span>
              </p>
            </div>
            <div>
              <Layers />
              <p>
                <strong>A thoughtful place to start</strong>
                <span>Original designs for the festive season.</span>
              </p>
            </div>
            <div>
              <Zap />
              <p>
                <strong>Ready in minutes</strong>
                <span>From a good wish to a card worth sharing.</span>
              </p>
            </div>
          </div>
        </section>
        <section className="occasion-section page-width">
          <h2>A little thought goes a long way.</h2>
          <p>Find the right design for your next good wish.</p>
          <div className="occasion-links">
            <Link href="/templates?category=christmas">
              Christmas <span>2 designs</span>
              <ArrowRight size={18} />
            </Link>
            <Link href="/templates?category=new-year">
              New Year <span>1 design</span>
              <ArrowRight size={18} />
            </Link>
            <Link href="/templates">
              View all templates <ArrowRight size={18} />
            </Link>
          </div>
        </section>
        <section id="how-it-works" className="how-section page-width">
          <h2>From your business. With a personal touch.</h2>
          <div className="steps">
            <div>
              <Layers />
              <h3>Choose a design</h3>
              <p>Start with an original Christmas or New Year greeting.</p>
            </div>
            <div>
              <Palette />
              <h3>Make it yours</h3>
              <p>
                Add your logo, edit every word, and bring in your brand colours.
              </p>
            </div>
            <div>
              <Download />
              <h3>Download & share</h3>
              <p>
                Export a crisp image, ready for your customers and your
                channels.
              </p>
            </div>
          </div>
          <Link href="/templates" className="button primary">
            Find your card <ArrowRight size={18} />
          </Link>
        </section>
      </main>
      <footer className="site-footer page-width">
        <Brand />
        <p>Good wishes, beautifully personal.</p>
        <span>Made for your business.</span>
      </footer>
    </>
  );
}
