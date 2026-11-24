import { SignJWT, jwtVerify } from "jose";
import type { Role } from "./users";

export const COOKIE_NAME = "session";

export type SessionPayload = {
  userId: string;
  name: string;
  role: Role;
};

export function getSessionDays(): number {
  return Number(process.env.SESSION_DAYS) || 7;
}

function getKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not set");
  return new TextEncoder().encode(secret);
}

export async function signToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${getSessionDays()}d`)
    .sign(getKey());
}

export async function verifyToken(
  token: string | undefined
): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getKey(), {
      algorithms: ["HS256"],
    });
    return {
      userId: payload.userId as string,
      name: payload.name as string,
      role: payload.role as Role,
    };
  } catch {
    return null; // expired, tampered or invalid token
  }
}