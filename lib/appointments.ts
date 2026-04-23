import "server-only";

import { AppointmentStatus } from "@prisma/client";

import { prisma } from "@/lib/prisma";

export type AppointmentFilter = {
  q?: string;
  status?: AppointmentStatus | "ALL";
  serviceType?: string;
};

export async function getAppointmentDrafts(filter?: AppointmentFilter) {
  const q = filter?.q?.trim();

  return prisma.appointmentDraft.findMany({
    where: {
      ...(filter?.status && filter.status !== "ALL" ? { status: filter.status } : {}),
      ...(filter?.serviceType
        ? {
            inquiry: {
              is: {
                serviceType: filter.serviceType
              }
            }
          }
        : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { location: { contains: q, mode: "insensitive" } },
              { notes: { contains: q, mode: "insensitive" } },
              {
                inquiry: {
                  is: {
                    name: { contains: q, mode: "insensitive" }
                  }
                }
              },
              {
                inquiry: {
                  is: {
                    email: { contains: q, mode: "insensitive" }
                  }
                }
              },
              {
                inquiry: {
                  is: {
                    serviceType: { contains: q, mode: "insensitive" }
                  }
                }
              },
              {
                inquiry: {
                  is: {
                    message: { contains: q, mode: "insensitive" }
                  }
                }
              },
              {
                inquiry: {
                  is: {
                    messages: {
                      some: {
                        body: { contains: q, mode: "insensitive" }
                      }
                    }
                  }
                }
              },
              {
                inquiry: {
                  is: {
                    messages: {
                      some: {
                        subject: { contains: q, mode: "insensitive" }
                      }
                    }
                  }
                }
              }
            ]
          }
        : {})
    },
    orderBy: [{ proposedDate: "asc" }, { createdAt: "desc" }],
    include: {
      inquiry: {
        include: {
          messages: {
            orderBy: { createdAt: "asc" }
          }
        }
      }
    }
  });
}

export async function createAppointmentFromInquiry(input: {
  inquiryId: number;
  proposedDate?: Date | null;
  location?: string;
  notes?: string;
  title?: string;
}) {
  return prisma.appointmentDraft.create({
    data: {
      inquiryId: input.inquiryId,
      title: input.title,
      proposedDate: input.proposedDate ?? null,
      location: input.location || "op locatie",
      notes: input.notes,
      status: AppointmentStatus.DRAFT
    }
  });
}
