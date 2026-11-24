import { cookies } from "next/headers";
import {
  COOKIE_NAME,
  getSessionDays,
  signToken,
  verifyToken,
  type SessionPayload,
} from "./session";
import type { User } from "./users";

export async function createSession(user: User) {
  const token = await signToken({
    userId: user.id,
    name: user.name,
    role: user.role,
  });

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: getSessionDays() * 24 * 60 * 60,
  });
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  return verifyToken(cookieStore.get(COOKIE_NAME)?.value);
}

export async function destroySession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}