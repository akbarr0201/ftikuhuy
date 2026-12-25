import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Instagram, Mail } from "lucide-react";
import { MobileMenu } from "@/components/mobile-menu";
import { createClient } from "@/lib/supabase/server";
import "../styles.css";
import "./site.css";
import "./theme.css";

export const metadata: Metadata = {
  title: { default: "BEM FTIK — Bergerak Bersama", template: "%s | BEM FTIK" },
  description: "Informasi, program kerja, dan aspirasi mahasiswa Fakultas Teknik dan Ilmu Komputer.",
};

const links = [
  ["Beranda", "/#beranda"], ["Profil", "/#tentang"], ["Program Kerja", "/#agenda"],
  ["Berita", "/#kabar"], ["Struktur", "/#struktur"], ["Kontak", "/#kontak"],
];

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const supabase = await createClient();
  const { data: { user } } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
  const accountHref = user ? "/dashboard" : "/login";
  const accountLabel = user ? "Dashboard Pengurus" : "Login Pengurus";
  return <html lang="id" data-scroll-behavior="smooth"><body>
    <a className="skip-link" href="#main">Lewati ke konten</a>
    <header className="site-header">
      <Link className="brand" href="/#beranda" aria-label="BEM FTIK, beranda">
        <Image className="brand-logo" src="/logo.png" alt="Logo KBM Unindra" width={40} height={44} priority />
        <span className="brand-name">BEM <b>FTIK</b><small>FAKULTAS TEKNIK &amp; ILMU KOMPUTER</small></span>
      </Link>
      <MobileMenu links={links} accountHref={accountHref} accountLabel={accountLabel} />
      <nav className="navigation desktop-navigation" aria-label="Navigasi utama">
        {links.map(([label, href], index) => <Link className={`nav-link${index === 0 ? " active" : ""}`} href={href} key={label}>{label}</Link>)}
        <Link className="contact-link" href={accountHref}>{accountLabel} <ArrowUpRight size={13} /></Link>
      </nav>
    </header>
    <main id="main">{children}</main>
    <footer className="site-footer">
      <Link className="brand footer-brand" href="/#beranda"><Image className="brand-logo" src="/logo.png" alt="Logo KBM Unindra" width={40} height={44} /><span className="brand-name">BEM <b>FTIK</b><small>FAKULTAS TEKNIK &amp; ILMU KOMPUTER</small></span></Link>
      <span className="footer-copy">© {new Date().getFullYear()} BEM FTIK · PERIODE BERJALAN</span>
      <nav className="footer-nav" aria-label="Navigasi footer"><Link href="/#beranda">Beranda</Link><Link href="/#tentang">Profil</Link><Link href="/#kabar">Berita</Link><Link href="/aspirasi">Aspirasi</Link></nav>
      <div className="socials" aria-label="Media sosial BEM FTIK"><span aria-label="Instagram"><Instagram size={13} /></span><span aria-label="Email"><Mail size={13} /></span></div>
    </footer>
  </body></html>;
}
