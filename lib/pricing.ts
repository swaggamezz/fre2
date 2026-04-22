import "server-only";

import { prisma } from "@/lib/prisma";

export type PriceItemDisplay = {
  id: number;
  description: string;
  notes: string | null;
  priceCents: number;
  orderIndex: number;
  active: boolean;
};

export type PriceGroupDisplay = {
  id: number;
  name: string;
  orderIndex: number;
  items: PriceItemDisplay[];
};

export async function getPriceGroups() {
  const groups = await prisma.priceGroup.findMany({
    orderBy: { orderIndex: "asc" },
    include: {
      items: {
        orderBy: { orderIndex: "asc" }
      }
    }
  });

  return groups.map((group) => ({
    id: group.id,
    name: group.name,
    orderIndex: group.orderIndex,
    items: group.items.map((item) => ({
      id: item.id,
      description: item.description,
      notes: item.notes,
      priceCents: item.priceCents,
      orderIndex: item.orderIndex,
      active: item.active
    }))
  })) satisfies PriceGroupDisplay[];
}

export function formatPriceFromCents(priceCents: number) {
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR"
  }).format(priceCents / 100);
}
