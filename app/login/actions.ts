"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { getUserByEmail } from "@/lib/users";
import { createSession, destroySession } from "@/lib/auth";

export type LoginState = { error?: string; email?: string };

export async function loginAction(
  _prev: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Email and password are required.", email };
  }

  const user = await getUserByEmail(email);
  const valid = user ? await bcrypt.compare(password, user.passwordHash) : false;

  if (!user || !valid) {
    // Same message for both cases, so attackers can't tell which emails exist
    return { error: "Invalid email or password.", email };
  }

  await createSession(user);
  redirect("/dashboard");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}