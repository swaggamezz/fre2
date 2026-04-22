import "server-only";

import { prisma } from "@/lib/prisma";
import { decryptSecret, encryptSecret } from "@/lib/crypto";

const GOOGLE_PROVIDER = "google_calendar";

type GoogleTokenResponse = {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  scope?: string;
  token_type?: string;
};

const nowPlusSeconds = (seconds?: number) => {
  const value = seconds && Number.isFinite(seconds) ? seconds : 3600;
  return new Date(Date.now() + value * 1000);
};

export function isGoogleCalendarEnabled() {
  return process.env.GOOGLE_CALENDAR_ENABLED === "true";
}

function getOAuthConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI;

  return {
    clientId,
    clientSecret,
    redirectUri,
    configured: Boolean(clientId && clientSecret && redirectUri)
  };
}

export function getGoogleAuthUrl(state: string) {
  const config = getOAuthConfig();
  if (!config.configured) {
    throw new Error("Google OAuth is niet geconfigureerd.");
  }

  const params = new URLSearchParams({
    client_id: config.clientId!,
    redirect_uri: config.redirectUri!,
    response_type: "code",
    access_type: "offline",
    prompt: "consent",
    scope: "https://www.googleapis.com/auth/calendar.events",
    state
  });

  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

async function storeGoogleToken(token: GoogleTokenResponse) {
  await prisma.oAuthToken.upsert({
    where: { provider: GOOGLE_PROVIDER },
    update: {
      encryptedAccessToken: encryptSecret(token.access_token),
      encryptedRefreshToken: token.refresh_token
        ? encryptSecret(token.refresh_token)
        : undefined,
      expiresAt: nowPlusSeconds(token.expires_in),
      scope: token.scope,
      tokenType: token.token_type
    },
    create: {
      provider: GOOGLE_PROVIDER,
      encryptedAccessToken: encryptSecret(token.access_token),
      encryptedRefreshToken: token.refresh_token
        ? encryptSecret(token.refresh_token)
        : null,
      expiresAt: nowPlusSeconds(token.expires_in),
      scope: token.scope,
      tokenType: token.token_type
    }
  });
}

export async function exchangeGoogleCode(code: string) {
  const config = getOAuthConfig();
  if (!config.configured) {
    throw new Error("Google OAuth is niet geconfigureerd.");
  }

  const body = new URLSearchParams({
    code,
    client_id: config.clientId!,
    client_secret: config.clientSecret!,
    redirect_uri: config.redirectUri!,
    grant_type: "authorization_code"
  });

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body
  });

  if (!response.ok) {
    throw new Error("Google token exchange mislukt.");
  }

  const data = (await response.json()) as GoogleTokenResponse;
  await storeGoogleToken(data);
}

async function getValidAccessToken() {
  const token = await prisma.oAuthToken.findUnique({
    where: { provider: GOOGLE_PROVIDER }
  });

  if (!token) {
    return { ok: false as const, error: "Google Calendar is niet gekoppeld." };
  }

  const accessToken = decryptSecret(token.encryptedAccessToken);
  const refreshToken = token.encryptedRefreshToken
    ? decryptSecret(token.encryptedRefreshToken)
    : null;

  if (!token.expiresAt || token.expiresAt.getTime() > Date.now() + 60 * 1000) {
    return { ok: true as const, accessToken };
  }

  if (!refreshToken) {
    return { ok: false as const, error: "Google token verlopen en geen refresh token beschikbaar." };
  }

  const config = getOAuthConfig();
  if (!config.configured) {
    return { ok: false as const, error: "Google OAuth mist configuratie." };
  }

  const body = new URLSearchParams({
    client_id: config.clientId!,
    client_secret: config.clientSecret!,
    refresh_token: refreshToken,
    grant_type: "refresh_token"
  });

  const refreshResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body
  });

  if (!refreshResponse.ok) {
    return { ok: false as const, error: "Refresh van Google token mislukt." };
  }

  const refreshed = (await refreshResponse.json()) as GoogleTokenResponse;

  await storeGoogleToken({
    ...refreshed,
    refresh_token: refreshToken
  });

  return { ok: true as const, accessToken: refreshed.access_token };
}

export async function createGoogleCalendarEvent(input: {
  summary: string;
  description?: string;
  startIso: string;
  endIso?: string;
  location?: string;
}) {
  if (!isGoogleCalendarEnabled()) {
    return { ok: false as const, error: "Google Calendar integratie is uitgeschakeld." };
  }

  const token = await getValidAccessToken();
  if (!token.ok) {
    return token;
  }

  const start = input.startIso;
  const end = input.endIso ?? new Date(new Date(input.startIso).getTime() + 60 * 60 * 1000).toISOString();

  const response = await fetch("https://www.googleapis.com/calendar/v3/calendars/primary/events", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token.accessToken}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      summary: input.summary,
      description: input.description,
      location: input.location,
      start: { dateTime: start },
      end: { dateTime: end }
    })
  });

  if (!response.ok) {
    return { ok: false as const, error: "Kon Google Calendar event niet aanmaken." };
  }

  const data = (await response.json()) as { htmlLink?: string; id?: string };
  return { ok: true as const, eventId: data.id, eventUrl: data.htmlLink };
}
