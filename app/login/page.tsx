"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ArrowLeft, ArrowUpRight, KeyRound } from "lucide-react";
import { login, type LoginState } from "@/app/login/actions";

const initial: LoginState = {};
export default function LoginPage() {
  const [state, action, pending] = useActionState(login, initial);
  return <div className="subpage login-page"><div className="subpage-top"><Link className="back-link" href="/"><ArrowLeft size={14} /> Kembali ke beranda</Link><span className="section-kicker">AREA PENGURUS</span></div><section className="login-card"><span className="panel-icon"><KeyRound size={18} /></span><div className="section-kicker">MASUK DENGAN AKUN PENGURUS</div><h1>Selamat<br /><em>datang kembali.</em></h1><p>Kelola program kerja, berita, dan aspirasi sesuai peranmu.</p><form action={action} className="aspiration-form"><label>Username<input name="username" autoComplete="username" required minLength={3} maxLength={32} pattern="[a-zA-Z0-9._-]+" placeholder="Masukkan username" /></label><label>Kata sandi<input name="password" type="password" autoComplete="current-password" required minLength={8} placeholder="Masukkan kata sandi" /></label><button className="button button-dark" disabled={pending}>{pending ? "Memeriksa…" : "Masuk ke dashboard"}<ArrowUpRight size={15} /></button>{state.error && <p className="form-error" role="alert">{state.error}</p>}</form><div className="login-security">Akun pengurus dibuat oleh admin BEM. Belum punya akses? Hubungi BPH.</div></section></div>;
}
