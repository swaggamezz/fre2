import SectionHeading from "@/components/site/section-heading";
import Timeline from "@/components/site/timeline";
import MarkdownContent from "@/components/site/markdown-content";
import { getServices } from "@/lib/services";
import { getSiteContent } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function OverMijPage() {
  const [siteContent, services] = await Promise.all([getSiteContent(), getServices()]);

  return (
    <div className="container space-y-16 py-16">
      <section className="grid gap-10 md:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <SectionHeading
            kicker={siteContent.aboutPage.kicker}
            title={siteContent.aboutPage.title}
            description={siteContent.aboutPage.description}
          />
          <MarkdownContent content={siteContent.about.bioMd} />
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl border border-brand/10 bg-white p-8 shadow-card">
            <p className="text-xs uppercase tracking-[0.3em] text-black/40">{siteContent.aboutPage.awardsTitle}</p>
            <ul className="mt-4 space-y-3 text-sm text-black/60">
              {siteContent.about.awards.map((award) => (
                <li key={award}>{award}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-brand/10 bg-white p-8 shadow-card">
            <p className="text-xs uppercase tracking-[0.3em] text-black/40">{siteContent.aboutPage.skillsTitle}</p>
            <ul className="mt-4 space-y-3 text-sm text-black/60">
              {services.map((service) => (
                <li key={service.id}>{service.title}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="space-y-8">
        <SectionHeading
          kicker={siteContent.aboutPage.timelineKicker}
          title={siteContent.aboutPage.timelineTitle}
          description={siteContent.aboutPage.timelineDescription}
        />
        <Timeline items={siteContent.about.timeline} />
      </section>
    </div>
  );
}
