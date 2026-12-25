import Link from "next/link";
import { ArrowRight, CalendarDays, FileText, MessageCircle, MoveUpRight } from "lucide-react";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireMember } from "@/lib/auth";

export default async function DashboardHome({ searchParams }: { searchParams: Promise<{ forbidden?: string }> }) {
  const { profile } = await requireMember();
  const params = await searchParams;
  const admin = createAdminClient();
  const [programs, tasks, articles, aspirations] = admin ? await Promise.all([
    admin.from("programs").select("id", { count: "exact", head: true }),
    admin.from("program_tasks").select("id", { count: "exact", head: true }).neq("status", "done"),
    admin.from("news").select("id", { count: "exact", head: true }).eq("status", "draft"),
    profile.role === "admin" ? admin.from("aspirations").select("id", { count: "exact", head: true }).neq("status", "done") : Promise.resolve({ count: 0, error: null, data: null, status: 200, statusText: "" }),
  ]) : [null, null, null, null];
  return <><div className="dashboard-heading"><div><div className="section-kicker">DASHBOARD PENGURUS</div><h1>Halo, {profile.full_name?.split(" ")[0] || "Pengurus"}.</h1><p>Ringkasan pekerjaan BEM FTIK hari ini.</p></div><Link className="button button-dark" href="/dashboard/proker">Buka program kerja <ArrowRight size={14} /></Link></div>{params.forbidden && <p className="form-error">Menu tersebut hanya tersedia untuk peran tertentu.</p>}<div className="dashboard-stats"><Link className="dashboard-stat" href="/dashboard/proker"><span>PROGRAM KERJA</span><strong>{programs?.count ?? "—"}</strong><small>Program tercatat <MoveUpRight size={13} /></small></Link><Link className="dashboard-stat" href="/dashboard/proker"><span>TUGAS BELUM SELESAI</span><strong>{tasks?.count ?? "—"}</strong><small>Tugas perlu diperbarui <MoveUpRight size={13} /></small></Link><Link className="dashboard-stat" href="/dashboard/berita"><span>DRAF BERITA</span><strong>{articles?.count ?? "—"}</strong><small>Siap dilanjutkan <MoveUpRight size={13} /></small></Link>{profile.role === "admin" && <Link className="dashboard-stat" href="/dashboard/aspirasi"><span>ASPIRASI AKTIF</span><strong>{aspirations?.count ?? "—"}</strong><small>Menunggu tindak lanjut <MoveUpRight size={13} /></small></Link>}</div><div className="dashboard-welcome"><div className="welcome-icon"><CalendarDays size={18} /></div><div><h2>Mulai dari progres yang paling penting.</h2><p>Perbarui status tugas setelah selesai. Progres program akan dihitung otomatis dari tugas-tugasnya.</p></div><Link className="text-link" href="/dashboard/proker">Lihat tugas <ArrowRight size={13} /></Link></div><div className="dashboard-quick"><div className="dashboard-section-title"><div><span className="section-kicker">AKSES CEPAT</span><h2>Kelola ruang kerja</h2></div></div><div className="quick-grid"><Link href="/dashboard/proker"><CalendarDays size={18} /><b>Program kerja</b><small>Rencana, PIC, tenggat, dan progres</small></Link><Link href="/dashboard/berita"><FileText size={18} /><b>Berita</b><small>Tulis dan terbitkan kabar BEM</small></Link>{profile.role === "admin" && <Link href="/dashboard/aspirasi"><MessageCircle size={18} /><b>Aspirasi</b><small>Tinjau dan perbarui status</small></Link>}</div></div></>;
}
