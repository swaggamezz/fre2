import { SignJWT, jwtVerify } from "jose";

const SESSION_COOKIE = "ff_admin_session";
const SESSION_TTL_SECONDS = Number(process.env.ADMIN_SESSION_TTL_SECONDS ?? "604800");
const SESSION_SECRET = process.env.AUTH_SECRET ?? "dev-auth-secret-change-me";
const secretKey = new TextEncoder().encode(SESSION_SECRET);

export type AdminSession = {
  role: "admin";
  exp: number;
  iat: number;
};

export async function createAdminSessionToken() {
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(secretKey);
}

export async function verifyAdminSessionToken(token?: string | null): Promise<AdminSession | null> {
  if (!token) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, secretKey, {
      algorithms: ["HS256"]
    });

    if (payload.role !== "admin") {
      return null;
    }

    return payload as AdminSession;
  } catch {
    return null;
  }
}

export const adminAuthConfig = {
  SESSION_COOKIE,
  SESSION_TTL_SECONDS
};
