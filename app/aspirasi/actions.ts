"use server";

import { randomBytes } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";

export type AspirationState = { code?: string; status?: string; message?: string; error?: string };

export async function submitAspiration(_: AspirationState, formData: FormData): Promise<AspirationState> {
  if (String(formData.get("website") ?? "").trim()) return { error: "Formulir tidak dapat diproses." };
  if (process.env.TURNSTILE_SECRET_KEY) {
    const token = String(formData.get("cf-turnstile-response") ?? "");
    if (!token) return { error: "Selesaikan verifikasi anti-spam terlebih dahulu." };
    const verification = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY, response: token }),
      cache: "no-store",
    });
    const result = await verification.json() as { success?: boolean };
    if (!result.success) return { error: "Verifikasi anti-spam gagal. Muat ulang halaman dan coba lagi." };
  }
  const message = String(formData.get("message") ?? "").trim();
  const category = String(formData.get("category") ?? "Umum");
  if (message.length < 20 || message.length > 3000) return { error: "Isi aspirasi 20–3.000 karakter." };
  const allowedCategories = ["Akademik", "Fasilitas", "Kemahasiswaan", "Organisasi", "Umum"];
  if (!allowedCategories.includes(category)) return { error: "Kategori tidak valid." };
  const supabase = createAdminClient();
  if (!supabase) return { error: "Pengiriman aspirasi belum aktif. Pengurus perlu mengatur koneksi Supabase." };

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const code = randomBytes(5).toString("hex").toUpperCase();
    const { error } = await supabase.from("aspirations").insert({ tracking_code: code, category, message, status: "received" });
    if (!error) return { code, status: "Diterima", message: "Aspirasi tersimpan. Gunakan kode ini untuk melacak statusnya." };
    if (error.code !== "23505") return { error: "Aspirasi belum bisa disimpan. Coba beberapa saat lagi." };
  }
  return { error: "Kode lacak belum berhasil dibuat. Silakan coba lagi." };
}

export async function trackAspiration(_: AspirationState, formData: FormData): Promise<AspirationState> {
  const code = String(formData.get("tracking_code") ?? "").trim().toUpperCase();
  if (!/^[A-F0-9]{10}$/.test(code)) return { error: "Masukkan kode lacak 10 karakter." };
  const supabase = createAdminClient();
  if (!supabase) return { error: "Pelacakan belum aktif. Pengurus perlu mengatur koneksi Supabase." };
  const { data, error } = await supabase.from("aspirations").select("tracking_code,status,admin_response,created_at,updated_at").eq("tracking_code", code).maybeSingle();
  if (error || !data) return { error: "Kode lacak tidak ditemukan. Periksa kembali kodenya." };
  const names: Record<string, string> = { received: "Diterima", in_review: "Diproses", done: "Selesai" };
  return { code, status: names[data.status] ?? "Diterima", message: data.admin_response || "Aspirasi sedang ditinjau oleh pengurus." };
}
