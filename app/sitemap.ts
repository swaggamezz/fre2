import { MetadataRoute } from "next";

import { getPortfolioItems } from "@/lib/portfolio";
import { getServices } from "@/lib/services";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [portfolioItems, services] = await Promise.all([getPortfolioItems(), getServices()]);

  const staticRoutes = ["/", "/over-mij", "/diensten", "/portfolio", "/contact"].map(
    (route) => ({
      url: `${siteUrl}${route}`,
      lastModified: new Date()
    })
  );

  const serviceRoutes = services.map((service) => ({
    url: `${siteUrl}/diensten/${service.slug}`,
    lastModified: new Date()
  }));

  const portfolioRoutes = portfolioItems.map((item) => ({
    url: `${siteUrl}/portfolio/${item.slug}`,
    lastModified: item.createdAt
  }));

  return [...staticRoutes, ...serviceRoutes, ...portfolioRoutes];
}
