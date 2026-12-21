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
import { SiteFooter } from "@/components/site-footer";
import { TemplateCard } from "@/components/template-card";
import { FAQ } from "@/components/faq";
import { SITE_DESCRIPTION } from "@/lib/site";
import { previewSource } from "@/lib/templates/preview";
import { categories } from "@/lib/templates/categories";
import { templates, featuredTemplates } from "@/data/templates";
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
            <p>{SITE_DESCRIPTION}</p>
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
            role="group"
            aria-label={`Explore featured designs from our ${templates.length}-template library`}
          >
            {templates.slice(0, 3).map((template, index) => (
              <Link
                prefetch={false}
                key={template.id}
                className={`hero-card hero-card-${index}`}
                href={`/editor/${template.id}`}
                aria-label={`Create a ${template.name} card`}
              >
                <Image
                  src={previewSource(template)}
                  alt={`${template.name} business greeting card`}
                  width={1080}
                  height={1080}
                  sizes="(max-width: 760px) min(280px, calc(53vw - 21px)), min(320px, 27vw)"
                  loading="eager"
                  fetchPriority={index === 1 ? "high" : "auto"}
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
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/templates?category=${category.id}`}
              >
                {category.name}
                <span>
                  {
                    templates.filter((item) => item.category === category.id)
                      .length
                  }{" "}
                  designs
                </span>
                <ArrowRight size={18} />
              </Link>
            ))}
            <Link href="/templates">
              View all templates <ArrowRight size={18} />
            </Link>
          </div>
        </section>
        <section
          id="featured-templates"
          className="featured-section page-width"
          aria-labelledby="featured-heading"
        >
          <div className="section-heading">
            <div>
              <h2 id="featured-heading">
                A thoughtful start. A personal finish.
              </h2>
              <p>
                A few favourites from our collection, ready for your business.
              </p>
            </div>
            <Link href="/templates">
              Explore templates <ArrowRight size={17} />
            </Link>
          </div>
          <div className="template-grid">
            {featuredTemplates.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                headingLevel={3}
              />
            ))}
          </div>
        </section>
        <section id="how-it-works" className="how-section page-width">
          <h2>From your business. With a personal touch.</h2>
          <div className="steps">
            <div>
              <Layers />
              <h3>Choose a design</h3>
              <p>Find an original design for the occasion.</p>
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
        <FAQ />
      </main>
      <SiteFooter />
    </>
  );
}
