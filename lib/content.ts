import fs from "fs/promises";
import path from "path";

export type PortfolioContent = {
  slug: string;
  title: string;
  caption?: string;
  description?: string;
  tags?: string[];
  imageUrl?: string;
  imageUrls?: string[];
  type?: "image" | "video";
  source?: "instagram_export" | "manual";
  featured?: boolean;
};

export type ServiceContent = {
  title: string;
  description: string;
  priceNote?: string;
  orderIndex?: number;
};

const contentDir = path.join(process.cwd(), "content");

const readJson = async <T,>(fileName: string): Promise<T | null> => {
  try {
    const data = await fs.readFile(path.join(contentDir, fileName), "utf8");
    return JSON.parse(data) as T;
  } catch {
    return null;
  }
};

export const readPortfolioContent = async (): Promise<PortfolioContent[]> =>
  (await readJson<PortfolioContent[]>("portfolio.json")) ?? [];

export const readServicesContent = async (): Promise<ServiceContent[]> =>
  (await readJson<ServiceContent[]>("services.json")) ?? [];

