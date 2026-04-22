import Hero from "@/components/site/hero";
import SectionHeading from "@/components/site/section-heading";
import ServicesHighlight from "@/components/site/services-highlight";
import Testimonial from "@/components/site/testimonial";
import CtaStrip from "@/components/site/cta-strip";
import { getServices } from "@/lib/services";
import { getSiteContent } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [services, siteContent] = await Promise.all([
    getServices({ showOnHome: true }),
    getSiteContent()
  ]);

  return (
    <div className="space-y-20 pb-20">
      <Hero
        hero={siteContent.homeHero}
        focus={siteContent.atelierFocus}
        brand={siteContent.brand}
        location={siteContent.contact.location}
      />

      <section className="container space-y-8">
        <SectionHeading
          kicker={siteContent.homeServices.kicker}
          title={siteContent.homeServices.title}
          description={siteContent.homeServices.description}
        />
        <ServicesHighlight services={services} />
      </section>

      <section className="container">
        <Testimonial
          quote={siteContent.testimonial.quote}
          author={siteContent.testimonial.author}
        />
      </section>

      <section className="container">
        <CtaStrip
          kicker={siteContent.homeCta.kicker}
          title={siteContent.homeCta.title}
          description={siteContent.homeCta.description}
          primaryLabel={siteContent.homeCta.primaryLabel}
          primaryHref={siteContent.homeCta.primaryHref}
          secondaryLabel={siteContent.homeCta.secondaryLabel}
          secondaryHref={siteContent.homeCta.secondaryHref}
        />
      </section>
    </div>
  );
}
