"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Search, Send, ShieldCheck } from "lucide-react";
import { submitAspiration, trackAspiration, type AspirationState } from "@/app/aspirasi/actions";

const initialState: AspirationState = {};

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: { sitekey: string; callback: (token: string) => void; "expired-callback": () => void }) => string;
      remove: (id: string) => void;
    };
  }
}

function TurnstileWidget() {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const container = useRef<HTMLDivElement>(null);
  const [token, setToken] = useState("");
  useEffect(() => {
    if (!siteKey || !container.current) return;
    let widgetId: string | undefined;
    let disposed = false;
    const renderWidget = () => {
      if (!disposed && window.turnstile && container.current) widgetId = window.turnstile.render(container.current, { sitekey: siteKey, callback: setToken, "expired-callback": () => setToken("") });
    };
    if (window.turnstile) renderWidget();
    else {
      let script = document.querySelector<HTMLScriptElement>("#turnstile-api");
      if (!script) {
        script = document.createElement("script");
        script.id = "turnstile-api";
        script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);
      }
      script.addEventListener("load", renderWidget, { once: true });
    }
    return () => { disposed = true; if (widgetId && window.turnstile) window.turnstile.remove(widgetId); };
  }, [siteKey]);
  if (!siteKey) return null;
  return <><div ref={container} className="turnstile-box" /><input type="hidden" name="cf-turnstile-response" value={token} /></>;
}

export function AspirationForm() {
  const [state, action, pending] = useActionState(submitAspiration, initialState);
  return <form className="aspiration-form" action={action}>
    <label>Kategori<select name="category" defaultValue="Umum"><option>Umum</option><option>Akademik</option><option>Fasilitas</option><option>Kemahasiswaan</option><option>Organisasi</option></select></label>
    <label>Apa yang ingin kamu sampaikan?<textarea name="message" minLength={20} maxLength={3000} rows={6} required placeholder="Ceritakan situasi, usulan, atau hal yang perlu ditindaklanjuti. Hindari menuliskan nama atau informasi pribadi." /></label>
    <label className="honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
    <TurnstileWidget />
    <p className="form-note"><ShieldCheck size={15} /> Formulir ini tidak meminta atau menyimpan identitas pengirim.</p>
    <button className="button button-dark" disabled={pending}>{pending ? "Mengirim…" : "Kirim secara anonim"}<Send size={14} /></button>
    {state.error && <p className="form-error" role="alert">{state.error}</p>}
    {state.code && <div className="result-card success-card" role="status"><span className="result-label">KODE LACAK · SIMPAN KODE INI</span><strong className="tracking-code">{state.code}</strong><p>{state.message}</p><a className="text-link" href="#lacak">Lacak statusnya <Search size={13} /></a></div>}
  </form>;
}

export function TrackingForm() {
  const [state, action, pending] = useActionState(trackAspiration, initialState);
  return <form className="tracking-form" action={action}><label htmlFor="tracking-code">Kode lacak</label><div className="tracking-input"><input id="tracking-code" name="tracking_code" maxLength={10} minLength={10} pattern="[A-Fa-f0-9]{10}" placeholder="Contoh: 3F91A0BC2D" required /><button className="button button-dark" disabled={pending}>{pending ? "Mencari…" : "Lacak"}<Search size={14} /></button></div>{state.error && <p className="form-error" role="alert">{state.error}</p>}{state.code && <div className="result-card" role="status"><span className="result-label">ASPIRASI {state.code}</span><strong>{state.status}</strong><p>{state.message}</p><div className="status-steps"><span className="done">Diterima</span><span className={state.status === "Diproses" || state.status === "Selesai" ? "done" : ""}>Diproses</span><span className={state.status === "Selesai" ? "done" : ""}>Selesai</span></div></div>}</form>;
}
