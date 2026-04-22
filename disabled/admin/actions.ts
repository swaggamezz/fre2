"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import {
  loginSchema,
  portfolioSchema,
  serviceSchema,
  parseTags,
  parseImageUrls
} from "@/lib/validations";
import {
  clearSessionCookie,
  createSessionToken,
  requireAdmin,
  setSessionCookie,
  validateCredentials
} from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { prisma } from "@/lib/prisma";
import { saveUpload } from "@/lib/uploads";
import { slugify } from "@/lib/slugify";
import { importPortfolioFromFile } from "@/lib/import";

export type ActionState = {
  status: "success" | "error";
  message: string;
  created?: number;
  skipped?: number;
};

const formError = (message: string): ActionState => ({
  status: "error",
  message
});

export async function loginAction(
  _: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  const ip = headers().get("x-forwarded-for") ?? "unknown";
  const limiter = rateLimit(`login:${ip}`);
  if (!limiter.allowed) {
    return formError("Te veel pogingen. Probeer straks opnieuw.");
  }

  const parsed = loginSchema.safeParse({
    username: formData.get("username"),
    password: formData.get("password")
  });

  if (!parsed.success) {
    return formError(parsed.error.errors[0]?.message ?? "Ongeldige invoer.");
  }

  if (!validateCredentials(parsed.data.username, parsed.data.password)) {
    return formError("Inloggen mislukt. Check je gegevens.");
  }

  const token = createSessionToken(parsed.data.username);
  setSessionCookie(token);
  redirect("/admin");
}

export async function logoutAction() {
  clearSessionCookie();
  redirect("/admin/login");
}

export async function createPortfolioItem(
  _: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  requireAdmin();

  const parsed = portfolioSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    caption: formData.get("caption"),
    description: formData.get("description"),
    tags: formData.get("tags"),
    imageUrl: formData.get("imageUrl"),
    imageUrls: formData.get("imageUrls"),
    type: formData.get("type"),
    source: formData.get("source"),
    featured: formData.get("featured")
  });

  if (!parsed.success) {
    return formError(parsed.error.errors[0]?.message ?? "Ongeldige invoer.");
  }

  const imageFiles = formData.getAll("images");
  const uploadedUrls: string[] = [];
  for (const file of imageFiles) {
    if (file instanceof File && file.size > 0) {
      uploadedUrls.push(await saveUpload(file));
    }
  }

  const coverInput = parsed.data.imageUrl?.toString().trim() ?? "";
  const listInput = parseImageUrls(parsed.data.imageUrls);
  const imageUrlList = [
    ...(coverInput ? [coverInput] : []),
    ...listInput,
    ...uploadedUrls
  ];
  const uniqueImageUrls = Array.from(new Set(imageUrlList));
  const imageUrl = coverInput || uniqueImageUrls[0] || null;

  const slug = parsed.data.slug
    ? slugify(parsed.data.slug)
    : slugify(parsed.data.title);

  try {
    await prisma.portfolioItem.create({
      data: {
        slug,
        title: parsed.data.title,
        caption: parsed.data.caption,
        description: parsed.data.description,
        tags: parseTags(parsed.data.tags),
        imageUrl,
        imageUrls: uniqueImageUrls,
        type: parsed.data.type,
        source: parsed.data.source,
        featured: parsed.data.featured ?? false
      }
    });
  } catch (error) {
    return formError("Aanmaken mislukt. Controleer de slug op duplicaten.");
  }

  revalidatePath("/");
  revalidatePath("/portfolio");
  revalidatePath("/admin");
  return { status: "success", message: "Portfolio-item toegevoegd." };
}

export async function updatePortfolioItem(
  _: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  requireAdmin();

  const id = Number(formData.get("id"));
  if (!id) {
    return formError("Onbekend item.");
  }

  const parsed = portfolioSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    caption: formData.get("caption"),
    description: formData.get("description"),
    tags: formData.get("tags"),
    imageUrl: formData.get("imageUrl"),
    imageUrls: formData.get("imageUrls"),
    type: formData.get("type"),
    source: formData.get("source"),
    featured: formData.get("featured")
  });

  if (!parsed.success) {
    return formError(parsed.error.errors[0]?.message ?? "Ongeldige invoer.");
  }

  const updateFiles = formData.getAll("images");
  const updateUploads: string[] = [];
  for (const file of updateFiles) {
    if (file instanceof File && file.size > 0) {
      updateUploads.push(await saveUpload(file));
    }
  }

  const updateCover = parsed.data.imageUrl?.toString().trim() ?? "";
  const updateList = parseImageUrls(parsed.data.imageUrls);
  const updateUrlList = [
    ...(updateCover ? [updateCover] : []),
    ...updateList,
    ...updateUploads
  ];
  const uniqueUpdateUrls = Array.from(new Set(updateUrlList));
  const imageUrl = updateCover || uniqueUpdateUrls[0] || null;

  const slug = parsed.data.slug
    ? slugify(parsed.data.slug)
    : slugify(parsed.data.title);

  try {
    await prisma.portfolioItem.update({
      where: { id },
      data: {
        slug,
        title: parsed.data.title,
        caption: parsed.data.caption,
        description: parsed.data.description,
        tags: parseTags(parsed.data.tags),
        imageUrl,
        imageUrls: uniqueUpdateUrls,
        type: parsed.data.type,
        source: parsed.data.source,
        featured: parsed.data.featured ?? false
      }
    });
  } catch (error) {
    return formError("Bijwerken mislukt. Controleer de slug.");
  }

  revalidatePath("/");
  revalidatePath("/portfolio");
  revalidatePath("/admin");
  return { status: "success", message: "Portfolio-item bijgewerkt." };
}

export async function deletePortfolioItem(id: number) {
  requireAdmin();
  await prisma.portfolioItem.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/portfolio");
  revalidatePath("/admin");
}

export async function createService(
  _: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  requireAdmin();

  const parsed = serviceSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    priceNote: formData.get("priceNote"),
    orderIndex: formData.get("orderIndex")
  });

  if (!parsed.success) {
    return formError(parsed.error.errors[0]?.message ?? "Ongeldige invoer.");
  }

  await prisma.service.create({
    data: {
      title: parsed.data.title,
      description: parsed.data.description,
      priceNote: parsed.data.priceNote,
      orderIndex: parsed.data.orderIndex ?? 0
    }
  });

  revalidatePath("/diensten");
  revalidatePath("/admin");
  return { status: "success", message: "Dienst toegevoegd." };
}

export async function updateService(
  _: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  requireAdmin();

  const id = Number(formData.get("id"));
  if (!id) {
    return formError("Onbekende dienst.");
  }

  const parsed = serviceSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    priceNote: formData.get("priceNote"),
    orderIndex: formData.get("orderIndex")
  });

  if (!parsed.success) {
    return formError(parsed.error.errors[0]?.message ?? "Ongeldige invoer.");
  }

  await prisma.service.update({
    where: { id },
    data: {
      title: parsed.data.title,
      description: parsed.data.description,
      priceNote: parsed.data.priceNote,
      orderIndex: parsed.data.orderIndex ?? 0
    }
  });

  revalidatePath("/diensten");
  revalidatePath("/admin");
  return { status: "success", message: "Dienst bijgewerkt." };
}

export async function deleteService(id: number) {
  requireAdmin();
  await prisma.service.delete({ where: { id } });
  revalidatePath("/diensten");
  revalidatePath("/admin");
}

export async function importPortfolioJson(_: ActionState | null) {
  requireAdmin();
  const result = await importPortfolioFromFile();
  revalidatePath("/");
  revalidatePath("/portfolio");
  revalidatePath("/admin");
  return {
    status: "success",
    message: `Import voltooid. ${result.created} toegevoegd, ${result.skipped} overgeslagen.`,
    created: result.created,
    skipped: result.skipped
  };
}

