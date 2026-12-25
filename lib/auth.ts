import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getDemoCookieName, isValidDemoSession } from "@/lib/demo-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type Role = "member" | "department_head" | "admin";
export async function requireMember(roles?: Role[]) {
  const supabase = await createClient();
  if (!supabase) {
    const cookieStore = await cookies();
    const validDemo = isValidDemoSession(cookieStore.get(getDemoCookieName())?.value);
    if (!validDemo) redirect("/login?setup=1");
    return { supabase: null, user: { id: "local-demo-admin", email: "admin@demo.local" }, profile: { full_name: "Admin FTIK (Demo)", role: "admin", department_id: null } };
  }
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const profileReader = createAdminClient() ?? supabase;
  const { data: profile, error } = await profileReader.from("profiles").select("full_name,role,department_id").eq("id", user.id).maybeSingle();
  if (error || !profile) redirect("/login?profile=missing");
  if (roles && !roles.includes(profile.role as Role)) redirect("/dashboard?forbidden=1");
  return { supabase, user, profile };
}
