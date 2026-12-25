"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { checkDemoCredentials, createDemoSession, getDemoCookieName } from "@/lib/demo-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type LoginState = { error?: string };
export async function login(_: LoginState, formData: FormData): Promise<LoginState> {
  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const admin = createAdminClient();
  const supabase = await createClient();
  if ((!supabase || !admin) && checkDemoCredentials(username, password)) {
    const cookieStore = await cookies();
    const session = createDemoSession(username);
    cookieStore.set(getDemoCookieName(), session.value, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: session.maxAge });
    redirect("/dashboard");
  }
  if (!supabase || !admin) return { error: "Login belum dikonfigurasi. Tambahkan koneksi Supabase di .env.local." };
  if (!/^[a-z0-9._-]{3,32}$/.test(username)) return { error: "Username atau kata sandi tidak cocok." };
  const { data: profile } = await admin.from("profiles").select("id").eq("username", username).maybeSingle();
  if (!profile) return { error: "Username atau kata sandi tidak cocok." };
  const { data: { user } } = await admin.auth.admin.getUserById(profile.id);
  if (!user?.email) return { error: "Username atau kata sandi tidak cocok." };
  const { error } = await supabase.auth.signInWithPassword({ email: user.email, password });
  if (error) return { error: "Email atau kata sandi tidak cocok." };
  redirect("/dashboard");
}

export async function logout() {
  const supabase = await createClient();
  await supabase?.auth.signOut();
  const cookieStore = await cookies();
  cookieStore.delete(getDemoCookieName());
  redirect("/");
}
