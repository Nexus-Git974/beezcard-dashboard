import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const COOKIE_NAME = "beezcard_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 14; // 14 jours

function getSecretKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      "SESSION_SECRET manquant ou trop court — défini une valeur forte dans .env"
    );
  }
  return new TextEncoder().encode(secret);
}

export type SessionPayload = {
  userId: string; // BigInt sérialisé en string dans le JWT
};

export async function createSessionCookie(userId: bigint) {
  const token = await new SignJWT({ userId: userId.toString() })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getSecretKey());

  cookies().set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    // Cloisonnement volontaire : ce cookie n'est valide QUE sur ce sous-domaine
    // (jamais .beezcard.re) — voir beezcard-architecture.md, section isolation
    // des sessions entre app. et admin.
    domain: process.env.COOKIE_DOMAIN,
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  });
}

export async function getSession(): Promise<SessionPayload | null> {
  const token = cookies().get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (typeof payload.userId !== "string") return null;
    return { userId: payload.userId };
  } catch {
    return null;
  }
}

export function destroySessionCookie() {
  cookies().set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    domain: process.env.COOKIE_DOMAIN,
    path: "/",
    maxAge: 0,
  });
}

export const SESSION_COOKIE_NAME = COOKIE_NAME;

// Note : ce fichier utilise Prisma (runtime Node), donc uniquement importable
// depuis des Server Components / Route Handlers — jamais depuis middleware.ts
// (runtime edge), qui réimplémente sa propre vérification JWT sans Prisma.
export async function getCurrentUser() {
  const session = await getSession();
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: BigInt(session.userId) },
    include: { pages: true },
  });
  return user;
}
