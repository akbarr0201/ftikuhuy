"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireMember } from "@/lib/auth";
import { logout } from "@/app/login/actions";

export async function updateAspiration(formData: FormData) {
  const { user } = await requireMember(["admin"]);
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  const response = String(formData.get("admin_response") ?? "").trim();
  if (!["received", "in_review", "done"].includes(status)) return;
  const supabase = createAdminClient();
  if (!supabase) return;
  await supabase.from("aspirations").update({ status, admin_response: response || null, handled_by: user.id, updated_at: new Date().toISOString() }).eq("id", id);
  revalidatePath("/dashboard/aspirasi");
}

export async function createProgram(formData: FormData) {
  const { user, profile } = await requireMember(["department_head", "admin"]);
  const supabase = createAdminClient();
  if (!supabase) return;
  const name = String(formData.get("name") ?? "").trim();
  const departmentId = profile.role === "admin" ? String(formData.get("department_id") ?? "") : profile.department_id;
  const startsAt = String(formData.get("starts_at") ?? "");
  if (!name || !departmentId || !startsAt) return;
  await supabase.from("programs").insert({ name, description: String(formData.get("description") ?? "").trim(), department_id: departmentId, starts_at: startsAt, ends_at: String(formData.get("ends_at") ?? "") || null, created_by: user.id, status: "planned" });
  revalidatePath("/");
  revalidatePath("/dashboard/proker");
}

export async function updateProgram(formData: FormData) {
  const { profile } = await requireMember(["department_head", "admin"]);
  const supabase = createAdminClient();
  if (!supabase) return;
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const startsAt = String(formData.get("starts_at") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || !name || !startsAt || !["planned", "ongoing", "completed", "cancelled"].includes(status)) return;
  let query = supabase.from("programs").update({ name, description: String(formData.get("description") ?? "").trim(), starts_at: startsAt, ends_at: String(formData.get("ends_at") ?? "") || null, status, updated_at: new Date().toISOString() }).eq("id", id);
  if (profile.role === "department_head") query = query.eq("department_id", profile.department_id);
  await query;
  revalidatePath("/");
  revalidatePath("/dashboard/proker");
}

export async function createTask(formData: FormData) {
  const { profile } = await requireMember(["department_head", "admin"]);
  const supabase = createAdminClient();
  if (!supabase) return;
  const programId = String(formData.get("program_id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const assignedTo = String(formData.get("assigned_to") ?? "") || null;
  const dueAt = String(formData.get("due_at") ?? "") || null;
  if (!programId || !title) return;
  const { data: program } = await supabase.from("programs").select("department_id").eq("id", programId).single();
  if (!program || (profile.role === "department_head" && program.department_id !== profile.department_id)) return;
  if (assignedTo) {
    const { data: assignee } = await supabase.from("profiles").select("id,department_id").eq("id", assignedTo).single();
    if (!assignee || (profile.role === "department_head" && assignee.department_id !== profile.department_id)) return;
  }
  await supabase.from("program_tasks").insert({ program_id: programId, title, due_at: dueAt, assigned_to: assignedTo, status: "todo" });
  revalidatePath("/dashboard/proker");
}

export async function updateTask(formData: FormData) {
  const { user, profile } = await requireMember();
  const supabase = createAdminClient();
  if (!supabase) return;
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!["todo", "in_progress", "done"].includes(status)) return;
  let query = supabase.from("program_tasks").update({ status, completed_at: status === "done" ? new Date().toISOString() : null }).eq("id", id);
  if (profile.role === "member") query = query.eq("assigned_to", user.id);
  if (profile.role === "department_head") {
    const { data: program } = await supabase.from("program_tasks").select("program_id,programs!inner(department_id)").eq("id", id).single();
    const department = Array.isArray(program?.programs) ? program.programs[0] : program?.programs;
    if (!department || (department as { department_id?: string }).department_id !== profile.department_id) return;
  }
  await query;
  revalidatePath("/dashboard/proker");
  revalidatePath("/");
}

export async function createNews(formData: FormData) {
  const { user, profile } = await requireMember(["department_head", "admin"]);
  const supabase = createAdminClient();
  if (!supabase) return;
  const title = String(formData.get("title") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "");
  const excerpt = String(formData.get("excerpt") ?? "").trim();
  if (!title || !slug || !excerpt) return;
  await supabase.from("news").insert({ title, slug, excerpt, body: String(formData.get("body") ?? excerpt), category: String(formData.get("category") ?? "Kabar BEM"), department_id: profile.role === "admin" ? (String(formData.get("department_id") ?? "") || null) : profile.department_id, author_id: user.id, status: "draft" });
  revalidatePath("/dashboard/berita");
}

export async function publishNews(formData: FormData) {
  const { profile } = await requireMember(["department_head", "admin"]);
  const supabase = createAdminClient();
  if (!supabase) return;
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!["draft", "published", "archived"].includes(status)) return;
  let query = supabase.from("news").update({ status, published_at: status === "published" ? new Date().toISOString() : null }).eq("id", id);
  if (profile.role === "department_head") query = query.eq("department_id", profile.department_id);
  await query;
  revalidatePath("/");
  revalidatePath("/dashboard/berita");
}

export async function updateNewsContent(formData: FormData) {
  const { profile } = await requireMember(["department_head", "admin"]);
  const supabase = createAdminClient();
  if (!supabase) return;
  const id = String(formData.get("id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const excerpt = String(formData.get("excerpt") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  if (!id || !title || !excerpt || !body) return;
  let query = supabase.from("news").update({ title, excerpt, body, updated_at: new Date().toISOString() }).eq("id", id);
  if (profile.role === "department_head") query = query.eq("department_id", profile.department_id);
  await query;
  revalidatePath("/");
  revalidatePath("/dashboard/berita");
}

export async function deleteNews(formData: FormData) {
  const { profile } = await requireMember(["admin", "department_head"]);
  const supabase = createAdminClient();
  if (!supabase) return;
  let query = supabase.from("news").delete().eq("id", String(formData.get("id") ?? ""));
  if (profile.role === "department_head") query = query.eq("department_id", profile.department_id);
  await query;
  revalidatePath("/");
  revalidatePath("/dashboard/berita");
}

export async function createDepartment(formData: FormData) {
  await requireMember(["admin"]);
  const supabase = createAdminClient();
  if (!supabase) redirect("/dashboard/profil?department=not-configured");
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  if (!name) redirect("/dashboard/profil?department=invalid");
  const { count, error: countError } = await supabase.from("departments").select("id", { count: "exact", head: true });
  if (countError) redirect(`/dashboard/profil?department=error&code=${encodeURIComponent(countError.code || "unknown")}`);
  const { error } = await supabase.from("departments").insert({ name, description, order_index: (count ?? 0) + 1 });
  if (error) redirect(`/dashboard/profil?department=error&code=${encodeURIComponent(error.code || "unknown")}`);
  revalidatePath("/");
  revalidatePath("/dashboard/profil");
  revalidatePath("/dashboard/anggota");
  redirect("/dashboard/profil?department=created");
}

export async function createAccount(formData: FormData) {
  await requireMember(["admin"]);
  const supabase = createAdminClient();
  if (!supabase) return;
  const name = String(formData.get("full_name") ?? "").trim();
  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const role = String(formData.get("role") ?? "member");
  const departmentId = String(formData.get("department_id") ?? "") || null;
  if (!name || !/^[a-z0-9._-]{3,32}$/.test(username) || !email || password.length < 12 || !["member", "department_head", "admin"].includes(role) || (role !== "admin" && !departmentId)) return;
  const { data, error } = await supabase.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: name, username } });
  if (error || !data.user) return;
  await supabase.from("profiles").update({ username, full_name: name, role, department_id: role === "admin" ? null : departmentId }).eq("id", data.user.id);
  revalidatePath("/dashboard/anggota");
}

export async function updateAccount(formData: FormData) {
  const { user } = await requireMember(["admin"]);
  const supabase = createAdminClient();
  if (!supabase) return;
  const id = String(formData.get("id") ?? "");
  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const role = String(formData.get("role") ?? "");
  const departmentId = String(formData.get("department_id") ?? "") || null;
  if (!id || id === user.id || !/^[a-z0-9._-]{3,32}$/.test(username) || !["member", "department_head", "admin"].includes(role) || (role !== "admin" && !departmentId)) return;
  await supabase.from("profiles").update({ username, role, department_id: role === "admin" ? null : departmentId, updated_at: new Date().toISOString() }).eq("id", id);
  revalidatePath("/dashboard/anggota");
}

export async function signOut() { await logout(); }
