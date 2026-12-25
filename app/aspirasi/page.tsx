import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, LockKeyhole, MessageCircle } from "lucide-react";
import { AspirationForm, TrackingForm } from "@/components/aspiration-forms";

export const metadata: Metadata = { title: "Aspirasi Mahasiswa" };

export default function AspirationPage() {
  return <div className="subpage aspiration-page"><div className="subpage-top"><Link className="back-link" href="/#beranda"><ArrowLeft size={14} /> Beranda</Link><span className="section-kicker">RUANG ASPIRASI FTIK</span></div><div className="aspiration-layout"><section className="aspiration-intro"><div className="eyebrow"><span className="live-dot" /> TERBUKA UNTUK SEMUA MAHASISWA</div><h1>Suaramu<br /><em>punya ruang.</em></h1><p>Sampaikan masukan, cerita, maupun persoalan yang perlu perhatian bersama. Pengurus akan meninjau dan memperbarui status aspirasi.</p><div className="privacy-note"><LockKeyhole size={17} /><span><b>Anonim dari awal.</b><br />Kami tidak meminta nama, email, atau NIM.</span></div><div className="aspiration-flow"><span>01 <b>Kirim</b></span><span>02 <b>Simpan kode</b></span><span>03 <b>Pantau status</b></span></div></section><section className="form-panel"><div className="form-panel-heading"><span className="panel-icon"><MessageCircle size={17} /></span><div><h2>Kirim aspirasi</h2><p>Isi dengan jelas agar pengurus dapat menindaklanjuti.</p></div></div><AspirationForm /></section></div><section className="tracking-section" id="lacak"><div><div className="section-kicker">PANTAU PERKEMBANGANNYA</div><h2>Aspirasi sudah dikirim?</h2><p>Masukkan kode lacak yang diberikan setelah formulir terkirim.</p></div><TrackingForm /></section><div className="aspiration-bottom"><span>Setiap aspirasi ditinjau oleh pengurus BEM FTIK.</span><Link className="text-link" href="/login">Pengurus masuk <ArrowUpRight size={13} /></Link></div></div>;
}
