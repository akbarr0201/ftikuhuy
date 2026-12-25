import { updateAspiration } from "@/app/dashboard/actions";
import { requireMember } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatDate } from "@/lib/data";

const statuses = { received: "Diterima", in_review: "Diproses", done: "Selesai" };
export default async function AspirationDashboard() {
  await requireMember(["admin"]);
  const admin = createAdminClient();
  const aspirations = admin ? (await admin.from("aspirations").select("id,tracking_code,category,message,status,admin_response,created_at").order("created_at", { ascending: false })).data ?? [] : [];
  return <><div className="dashboard-heading"><div><div className="section-kicker">RUANG ASPIRASI FTIK</div><h1>Aspirasi mahasiswa.</h1><p>Tinjau pesan anonim dan perbarui status tindak lanjutnya.</p></div></div><div className="aspiration-admin-list">{aspirations.length ? aspirations.map((item) => <article className="admin-aspiration" key={item.id}><header><div><span className="result-label">{item.tracking_code} · {item.category}</span><p>Diterima {formatDate(item.created_at)}</p></div><span className={`status-pill status-${item.status}`}>{statuses[item.status as keyof typeof statuses] ?? item.status}</span></header><blockquote>{item.message}</blockquote><form action={updateAspiration} className="manage-form aspiration-admin-form"><input type="hidden" name="id" value={item.id} /><label>Status<select name="status" defaultValue={item.status}><option value="received">Diterima</option><option value="in_review">Diproses</option><option value="done">Selesai</option></select></label><label className="wide-field">Catatan untuk pelacak<textarea name="admin_response" rows={2} defaultValue={item.admin_response ?? ""} placeholder="Pembaruan yang dapat dilihat pengirim" /></label><button className="button button-dark">Simpan tindak lanjut</button></form></article>) : <div className="empty-state"><span>Belum ada aspirasi masuk</span><p>Aspirasi anonim akan muncul di sini setelah layanan Supabase aktif.</p></div>}</div></>;
}
