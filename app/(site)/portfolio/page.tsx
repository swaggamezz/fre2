import SectionHeading from "@/components/site/section-heading";
import PortfolioFilter from "@/components/site/portfolio-filter";
import { getPortfolioCategories, getPortfolioItems } from "@/lib/portfolio";
import { getSiteContent } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function PortfolioPage() {
  const [items, categories, siteContent] = await Promise.all([
    getPortfolioItems(),
    getPortfolioCategories(),
    getSiteContent()
  ]);

  return (
    <div className="container space-y-12 py-16">
      <SectionHeading
        kicker={siteContent.portfolioPage.kicker}
        title={siteContent.portfolioPage.title}
        description={siteContent.portfolioPage.description}
      />

      <PortfolioFilter
        items={items}
        categories={categories}
        allLabel={siteContent.portfolioPage.allFilterLabel}
        ui={siteContent.portfolioUi}
      />
    </div>
  );
}
