import Image from "next/image";
import Link from "next/link";
import { BarChart3, BookOpenText, CalendarDays, FolderKanban, MessageCircle, Users, UserRoundCog } from "lucide-react";
import { requireMember } from "@/lib/auth";
import { signOut } from "@/app/dashboard/actions";

const items = [
  ["Ringkasan", "/dashboard", BarChart3],
  ["Program kerja", "/dashboard/proker", CalendarDays],
  ["Berita", "/dashboard/berita", BookOpenText],
  ["Aspirasi", "/dashboard/aspirasi", MessageCircle],
  ["Profil & departemen", "/dashboard/profil", Users],
  ["Akun pengurus", "/dashboard/anggota", UserRoundCog],
] as const;

export default async function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { user, profile } = await requireMember();
  const roleName = { admin: "Admin / BPH", department_head: "Ketua departemen", member: "Anggota" }[profile.role as "admin" | "department_head" | "member"] ?? "Pengurus";
  const isDemo = user.id === "local-demo-admin";

  return <div className="dashboard-shell">
    <aside className="dashboard-sidebar">
      <Link className="brand dashboard-brand" href="/">
        <Image className="brand-logo" src="/logo.png" alt="Logo KBM Unindra" width={40} height={44} />
        <span className="brand-name">BEM <b>FTIK</b><small>RUANG PENGURUS</small></span>
      </Link>
      <div className="sidebar-label">MENU PENGURUS</div>
      <nav aria-label="Menu dashboard">
        {items.map(([label, href, Icon]) => {
          const allowed = label === "Aspirasi" || label === "Profil & departemen" || label === "Akun pengurus" ? profile.role === "admin" : true;
          return allowed ? <Link className="dashboard-nav-link" href={href} key={href}><Icon size={16} />{label}</Link> : null;
        })}
      </nav>
      <div className="sidebar-spacer" />
      <div className="dashboard-user"><span className="avatar">{(profile.full_name || user.email || "P").slice(0, 1).toUpperCase()}</span><span><b>{profile.full_name || user.email}</b><small>{roleName}</small></span></div>
      <form action={signOut}><button className="signout-button">Keluar dari dashboard <FolderKanban size={14} /></button></form>
    </aside>
    <section className="dashboard-main">
      <header className="dashboard-topbar"><span>RUANG KERJA / <b>FTIK</b></span><Link href="/" target="_blank">Lihat situs ↗</Link></header>
      <main className="dashboard-content">{isDemo && <div className="demo-notice">Akun demo lokal · Perubahan belum tersimpan. Hubungkan Supabase untuk mengaktifkan database.</div>}{children}</main>
    </section>
  </div>;
}
