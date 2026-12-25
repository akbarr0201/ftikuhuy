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
  const supabase = await createClient();
  if (!supabase && checkDemoCredentials(username, password)) {
    const cookieStore = await cookies();
    const session = createDemoSession(username);
    cookieStore.set(getDemoCookieName(), session.value, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: session.maxAge });
    redirect("/dashboard");
  }
  if (!supabase) return { error: "Login belum dikonfigurasi. Tambahkan koneksi Supabase di environment aplikasi." };
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(username);
  if (isEmail) {
    const { data, error } = await supabase.auth.signInWithPassword({ email: username, password });
    if (error) return { error: "Email atau kata sandi tidak cocok." };
    const profileReader = createAdminClient() ?? supabase;
    const { data: profile, error: profileError } = await profileReader.from("profiles").select("id").eq("id", data.user.id).maybeSingle();
    if (profileError) {
      await supabase.auth.signOut();
      const detail = profileError.code ? `${profileError.code}: ${profileError.message}` : profileError.message;
      return { error: `Supabase gagal membaca profil (${detail}). Periksa policy SELECT profil dan SUPABASE_SECRET_KEY di Vercel.` };
    }
    if (!profile) {
      await supabase.auth.signOut();
      return { error: "Login berhasil, tetapi profil untuk akun ini belum ada di public.profiles. Jalankan SQL profil admin di Supabase." };
    }
    redirect("/dashboard");
  }
  const admin = createAdminClient();
  if (!admin) return { error: "Login dengan username belum dikonfigurasi. Tambahkan SUPABASE_SECRET_KEY di environment aplikasi." };
  if (!/^[a-z0-9._-]{3,32}$/.test(username)) return { error: "Username atau kata sandi tidak cocok." };
  const { data: profile } = await admin.from("profiles").select("id").eq("username", username).maybeSingle();
  if (!profile) return { error: "Username atau kata sandi tidak cocok." };
  const { data: { user } } = await admin.auth.admin.getUserById(profile.id);
  if (!user?.email) return { error: "Username atau kata sandi tidak cocok." };
  const { data: signedIn, error } = await supabase.auth.signInWithPassword({ email: user.email, password });
  if (error) return { error: "Email atau kata sandi tidak cocok." };
  const { data: signedInProfile, error: profileError } = await admin.from("profiles").select("id").eq("id", signedIn.user.id).maybeSingle();
  if (profileError) {
    await supabase.auth.signOut();
    const detail = profileError.code ? `${profileError.code}: ${profileError.message}` : profileError.message;
    return { error: `Supabase gagal membaca profil (${detail}). Periksa SUPABASE_SECRET_KEY di Vercel.` };
  }
  if (!signedInProfile) {
    await supabase.auth.signOut();
    return { error: "Login berhasil, tetapi profil akun belum ada di public.profiles." };
  }
  redirect("/dashboard");
}

export async function logout() {
  const supabase = await createClient();
  await supabase?.auth.signOut();
  const cookieStore = await cookies();
  cookieStore.delete(getDemoCookieName());
  redirect("/");
}
