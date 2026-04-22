import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";

import {
  adminAuthConfig,
  createAdminSessionToken,
  verifyAdminSessionToken,
  type AdminSession
} from "@/lib/auth-core";
import { prisma } from "@/lib/prisma";

const isHashLike = (value: string) =>
  value.startsWith("$2a$") || value.startsWith("$2b$") || value.startsWith("$2y$");

const ADMIN_PIN_SETTING_KEY = "admin.pin";

const readPinHashFromSetting = async () => {
  try {
    const row = await prisma.siteSettings.findUnique({
      where: { key: ADMIN_PIN_SETTING_KEY }
    });

    if (!row) {
      return null;
    }

    const value = row.value as unknown;
    if (typeof value === "string") {
      return value;
    }

    if (value && typeof value === "object" && "hash" in value) {
      const hash = (value as { hash?: unknown }).hash;
      if (typeof hash === "string") {
        return hash;
      }
    }

    return null;
  } catch {
    return null;
  }
};

const getActiveAdminPinHash = async () => {
  const dbHash = await readPinHashFromSetting();
  if (dbHash) {
    return dbHash;
  }

  return process.env.ADMIN_PIN_HASH ?? "";
};

export async function verifyAdminPin(pin: string) {
  const hash = await getActiveAdminPinHash();
  if (!hash) {
    return false;
  }

  if (isHashLike(hash)) {
    return bcrypt.compare(pin, hash);
  }

  return pin === hash;
}

export async function setAdminPinHash(hash: string) {
  await prisma.siteSettings.upsert({
    where: { key: ADMIN_PIN_SETTING_KEY },
    update: {
      value: {
        hash,
        updatedAt: new Date().toISOString()
      }
    },
    create: {
      key: ADMIN_PIN_SETTING_KEY,
      value: {
        hash,
        updatedAt: new Date().toISOString()
      }
    }
  });
}

export { adminAuthConfig, createAdminSessionToken, verifyAdminSessionToken };

export function setAdminSessionCookie(token: string) {
  cookies().set(adminAuthConfig.SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: adminAuthConfig.SESSION_TTL_SECONDS,
    path: "/",
    secure: process.env.NODE_ENV === "production"
  });
}

export function clearAdminSessionCookie() {
  cookies().set(adminAuthConfig.SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 0,
    path: "/",
    secure: process.env.NODE_ENV === "production"
  });
}

export async function getAdminSession() {
  const token = cookies().get(adminAuthConfig.SESSION_COOKIE)?.value;
  return verifyAdminSessionToken(token);
}

export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  return session;
}
