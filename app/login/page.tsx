"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { ArrowLeft, ArrowUpRight, Eye, EyeOff, KeyRound } from "lucide-react";
import { login, type LoginState } from "@/app/login/actions";

const initial: LoginState = {};

export default function LoginPage() {
  const [state, action, pending] = useActionState(login, initial);
  const [showPassword, setShowPassword] = useState(false);
  const [profileMissing, setProfileMissing] = useState(false);

  useEffect(() => {
    setProfileMissing(new URLSearchParams(window.location.search).get("profile") === "missing");
  }, []);

  return <div className="subpage login-page">
    <div className="subpage-top"><Link className="back-link" href="/"><ArrowLeft size={14} /> Kembali ke beranda</Link><span className="section-kicker">AREA PENGURUS</span></div>
    <section className="login-card">
      <span className="panel-icon"><KeyRound size={18} /></span>
      <div className="section-kicker">MASUK DENGAN AKUN PENGURUS</div>
      <h1>Selamat<br /><em>datang kembali.</em></h1>
      <p>Kelola program kerja, berita, dan aspirasi sesuai peranmu.</p>
      {profileMissing && <p className="form-error" role="alert">Sesi masuk ditemukan, tetapi profilnya belum terbaca. Coba masuk ulang; jika berulang, pastikan akun ini punya baris profil di Supabase.</p>}
      <form action={action} className="aspiration-form">
        <label>Username atau email<input name="username" autoComplete="username" required minLength={3} maxLength={254} placeholder="Masukkan username atau email" /></label>
        <label htmlFor="login-password">Kata sandi</label>
        <div className="password-field">
          <input id="login-password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required minLength={8} placeholder="Masukkan kata sandi" />
          <button className="password-toggle" type="button" aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} aria-pressed={showPassword} onClick={() => setShowPassword((current) => !current)}>
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>
        <button className="button button-dark" disabled={pending}>{pending ? "Memeriksa…" : "Masuk ke dashboard"}<ArrowUpRight size={15} /></button>
        {state.error && <p className="form-error" role="alert">{state.error}</p>}
      </form>
      <div className="login-security">Akun pengurus dibuat oleh admin BEM. Belum punya akses? Hubungi BPH.</div>
    </section>
  </div>;
}
