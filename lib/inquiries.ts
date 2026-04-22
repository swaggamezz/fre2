import "server-only";

import { InquiryStatus } from "@prisma/client";

import { prisma } from "@/lib/prisma";

export type InquiryFilter = {
  status?: InquiryStatus | "ALL";
  q?: string;
};

export async function getInquiries(filter?: InquiryFilter) {
  const q = filter?.q?.trim();

  return prisma.inquiry.findMany({
    where: {
      ...(filter?.status && filter.status !== "ALL" ? { status: filter.status } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { email: { contains: q, mode: "insensitive" } },
              { serviceType: { contains: q, mode: "insensitive" } },
              { message: { contains: q, mode: "insensitive" } },
              { internalNotes: { contains: q, mode: "insensitive" } },
              {
                messages: {
                  some: {
                    body: { contains: q, mode: "insensitive" }
                  }
                }
              },
              {
                messages: {
                  some: {
                    subject: { contains: q, mode: "insensitive" }
                  }
                }
              }
            ]
          }
        : {})
    },
    orderBy: { createdAt: "desc" },
    include: {
      messages: {
        orderBy: { createdAt: "asc" }
      },
      appointments: {
        orderBy: { createdAt: "desc" },
        take: 1
      }
    }
  });
}

export async function getInquiryById(id: number) {
  return prisma.inquiry.findUnique({
    where: { id },
    include: {
      messages: {
        orderBy: { createdAt: "asc" }
      },
      appointments: {
        orderBy: { createdAt: "desc" },
        take: 3
      }
    }
  });
}

export async function getInquiryMetrics() {
  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const [last7, last30, open] = await Promise.all([
    prisma.inquiry.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
    prisma.inquiry.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
    prisma.inquiry.count({ where: { status: { in: [InquiryStatus.NEW, InquiryStatus.IN_PROGRESS] } } })
  ]);

  return { last7, last30, open };
}

export async function exportInquiriesCsv() {
  const inquiries = await prisma.inquiry.findMany({ orderBy: { createdAt: "desc" } });

  const rows = [
    [
      "id",
      "createdAt",
      "name",
      "email",
      "phone",
      "serviceType",
      "message",
      "photoUrl",
      "preferredDate",
      "status",
      "internalNotes"
    ],
    ...inquiries.map((inquiry) => [
      inquiry.id,
      inquiry.createdAt.toISOString(),
      inquiry.name,
      inquiry.email,
      inquiry.phone ?? "",
      inquiry.serviceType,
      inquiry.message.replace(/\n/g, " "),
      inquiry.photoUrl ?? "",
      inquiry.preferredDate ? inquiry.preferredDate.toISOString() : "",
      inquiry.status,
      (inquiry.internalNotes ?? "").replace(/\n/g, " ")
    ])
  ];

  return rows
    .map((row) =>
      row
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(",")
    )
    .join("\n");
}
