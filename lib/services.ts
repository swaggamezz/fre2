import "server-only";

import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export type ServiceStepDisplay = {
  id: number;
  title: string;
  body: string;
  orderIndex: number;
};

export type ServiceDisplayItem = {
  id: number;
  slug: string;
  title: string;
  intro: string;
  bodyMd: string;
  category: string;
  showOnHome: boolean;
  orderIndex: number;
  steps: ServiceStepDisplay[];
};

type ServiceWithSteps = Prisma.ServiceGetPayload<{
  include: { steps: true };
}>;

const mapService = (service: ServiceWithSteps): ServiceDisplayItem => ({
  id: service.id,
  slug: service.slug,
  title: service.title,
  intro: service.intro,
  bodyMd: service.bodyMd,
  category: service.category,
  showOnHome: service.showOnHome,
  orderIndex: service.orderIndex,
  steps: service.steps.map((step) => ({
    id: step.id,
    title: step.title,
    body: step.body,
    orderIndex: step.orderIndex
  }))
});

export async function getServices(options?: { showOnHome?: boolean }) {
  const services = await prisma.service.findMany({
    where: options?.showOnHome ? { showOnHome: true } : undefined,
    orderBy: [{ orderIndex: "asc" }, { createdAt: "asc" }],
    include: {
      steps: {
        orderBy: { orderIndex: "asc" }
      }
    }
  });

  return services.map(mapService);
}

export async function getServiceBySlug(slug: string) {
  const service = await prisma.service.findUnique({
    where: { slug },
    include: {
      steps: {
        orderBy: { orderIndex: "asc" }
      }
    }
  });

  return service ? mapService(service) : null;
}

export async function getServiceTypes() {
  const services = await prisma.service.findMany({
    select: { title: true, slug: true },
    orderBy: { orderIndex: "asc" }
  });

  return services.map((service) => service.title);
}
