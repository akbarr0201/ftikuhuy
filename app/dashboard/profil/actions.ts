"use server";

import { revalidatePath } from "next/cache";
import { requireMember } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export async function updateProfileContent(formData: FormData) {
  await requireMember(["admin"]);
  const supabase = createAdminClient();
  if (!supabase) return;
  const values = ["vision", "mission", "term_label"] as const;
  for (const key of values) {
    await supabase.from("site_settings").upsert({ key, value: String(formData.get(key) ?? "").trim() }, { onConflict: "key" });
  }
  revalidatePath("/");
  revalidatePath("/dashboard/profil");
}

export async function updateDepartment(formData: FormData) {
  await requireMember(["admin"]);
  const supabase = createAdminClient();
  if (!supabase) return;
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  if (!id || !name) return;
  await supabase.from("departments").update({ name, description }).eq("id", id);
  revalidatePath("/");
  revalidatePath("/dashboard/profil");
}
