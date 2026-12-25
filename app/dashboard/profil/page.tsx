import { requireMember } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { updateDepartment, updateProfileContent } from "@/app/dashboard/profil/actions";
import { createDepartment } from "@/app/dashboard/actions";

export default async function ProfileDashboard({
  searchParams,
}: {
  searchParams: Promise<{ department?: string; code?: string }>;
}) {
  await requireMember(["admin"]);
  const params = await searchParams;
  const admin = createAdminClient();
  const { data: rowsData } = admin
    ? await admin.from("site_settings").select("key,value")
    : { data: [] };
  const rows = rowsData ?? [];
  const settings = Object.fromEntries(rows.map((row) => [row.key, row.value]));
  const { data: departmentsData } = admin
    ? await admin.from("departments").select("id,name,description").order("order_index")
    : { data: [] };
  const departments = departmentsData ?? [];

  return <>
    <div className="dashboard-heading">
      <div><div className="section-kicker">KONTEN ORGANISASI</div><h1>Profil BEM.</h1><p>Visi, misi, masa kepengurusan, dan departemen pada situs publik.</p></div>
    </div>
    <section className="dashboard-panel">
      <div className="dashboard-panel-heading"><div><span className="section-kicker">PROFIL UTAMA</span><h2>Identitas kepengurusan</h2></div></div>
      <form action={updateProfileContent} className="manage-form">
        <label>Label periode<input name="term_label" defaultValue={settings.term_label ?? ""} placeholder="Nama kabinet · Periode" /></label>
        <label>Visi<textarea name="vision" rows={3} defaultValue={settings.vision ?? ""} /></label>
        <label className="wide-field">Misi<textarea name="mission" rows={5} defaultValue={settings.mission ?? ""} placeholder="Tuliskan tiap butir misi pada baris terpisah." /></label>
        <button className="button button-dark">Simpan profil</button>
      </form>
    </section>
    <section className="dashboard-panel">
      <div className="dashboard-panel-heading"><div><span className="section-kicker">STRUKTUR ORGANISASI</span><h2>Departemen</h2></div></div>
      {params.department === "created" && <p className="department-feedback success-card" role="status">Departemen berhasil ditambahkan.</p>}
      {params.department === "error" && <p className="department-feedback form-error" role="alert">Gagal menyimpan departemen (kode {params.code ?? "tidak diketahui"}). Jalankan grant database terbaru di Supabase SQL Editor.</p>}
      {params.department === "not-configured" && <p className="department-feedback form-error" role="alert">SUPABASE_SECRET_KEY belum tersedia pada environment server.</p>}
      {params.department === "invalid" && <p className="department-feedback form-error" role="alert">Nama departemen wajib diisi.</p>}
      <form action={createDepartment} className="add-department-form">
        <input name="name" required placeholder="Nama departemen baru" aria-label="Nama departemen baru" />
        <input name="description" placeholder="Fokus kerja departemen" aria-label="Fokus kerja departemen" />
        <button className="small-action">Tambah departemen</button>
      </form>
      <div className="managed-list">
        {departments.length ? departments.map((department) => <form action={updateDepartment} className="department-edit" key={department.id}>
          <input type="hidden" name="id" value={department.id} />
          <label>Nama<input name="name" defaultValue={department.name} required /></label>
          <label>Fokus kerja<input name="description" defaultValue={department.description} /></label>
          <button className="small-action">Simpan</button>
        </form>) : <p className="empty-copy">Belum ada departemen. Tambahkan di atas untuk membangun struktur BEM.</p>}
      </div>
    </section>
  </>;
}
