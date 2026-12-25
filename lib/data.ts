import { createClient } from "@/lib/supabase/server";

export type Department = { id: string; name: string; description: string; order_index: number };
export type NewsItem = { id: string; title: string; slug: string; excerpt: string; category: string; published_at: string; cover_color?: string | null };
export type Program = { id: string; name: string; description: string; department: string; starts_at: string; ends_at: string | null; status: string; progress: number };
export const programStatusNames: Record<string, string> = { planned: "Direncanakan", ongoing: "Berjalan", completed: "Selesai", cancelled: "Dibatalkan" };

export const isLocalDemo = process.env.NODE_ENV !== "production" && !process.env.NEXT_PUBLIC_SUPABASE_URL;

export const departments: Department[] = [
  ["Advokasi Mahasiswa", "Aspirasi dan pendampingan mahasiswa"],
  ["Dalam Negeri", "Koordinasi internal dan tata kelola organisasi"],
  ["Luar Negeri", "Relasi dan kolaborasi eksternal"],
  ["Pengembangan Mahasiswa", "Minat, bakat, dan pengembangan diri"],
  ["Riset dan Teknologi", "Inovasi, riset, dan rekayasa teknologi"],
  ["Komunikasi dan Informasi", "Media, publikasi, dan informasi"],
  ["Sosial Masyarakat", "Pengabdian dan dampak sosial"],
  ["Ekonomi Kreatif", "Kewirausahaan dan kemandirian"],
  ["Kaderisasi", "Regenerasi dan penguatan organisasi"],
  ["PSDM", "Pengembangan sumber daya mahasiswa dan kaderisasi"],
  ["Pendidikan dan Keilmuan", "Ruang belajar dan pengembangan akademik"],
  ["Minat dan Bakat", "Komunitas, seni, dan olahraga"],
  ["Hubungan Antar Lembaga", "Kemitraan lintas organisasi"],
  ["Lingkungan dan Keselamatan", "Kampus berkelanjutan dan aman"],
  ["Kesekretariatan", "Administrasi dan arsip organisasi"],
  ["Pengembangan Karier", "Kesiapan kerja dan jejaring profesi"],
  ["Pengabdian Masyarakat", "Kolaborasi dan kontribusi nyata untuk masyarakat"],
].map(([name, description], index) => ({ id: `demo-dept-${index + 1}`, name, description, order_index: index + 1 }));

export const news: NewsItem[] = [
  { id: "demo-news-1", title: "BEM FTIK membuka ruang aspirasi mahasiswa", slug: "ruang-aspirasi-mahasiswa", excerpt: "Masukan dan gagasan mahasiswa kini dapat dikirim anonim, lalu dipantau melalui kode lacak pribadi.", category: "ASPIRASI", published_at: "2026-12-18", cover_color: "blue" },
  { id: "demo-news-2", title: "Forum kolaborasi teknologi untuk kampus yang lebih inklusif", slug: "forum-kolaborasi-teknologi", excerpt: "Mahasiswa lintas bidang bertemu untuk merancang solusi teknologi yang menjawab kebutuhan kampus.", category: "KOLABORASI", published_at: "2026-12-12", cover_color: "cyan" },
  { id: "demo-news-3", title: "Pendaftaran relawan Tech for Community dibuka", slug: "relawan-tech-for-community", excerpt: "Bawa keahlian rekayasa dan komputasi ke kegiatan belajar bersama masyarakat sekitar.", category: "PENGABDIAN", published_at: "2026-12-06", cover_color: "navy" },
  { id: "demo-news-4", title: "Rangkuman aspirasi mahasiswa periode semester ini", slug: "rangkuman-aspirasi-semester", excerpt: "Catatan isu dan usulan yang masuk menjadi bahan koordinasi lintas departemen BEM.", category: "RILIS PERS", published_at: "2026-11-28", cover_color: "blue" },
  { id: "demo-news-5", title: "Kelas persiapan karier bidang teknologi kembali hadir", slug: "kelas-persiapan-karier", excerpt: "Sesi singkat untuk mengenal portofolio, wawancara, dan praktik kerja tim di bidang teknologi.", category: "PENGEMBANGAN", published_at: "2026-11-21", cover_color: "cyan" },
  { id: "demo-news-6", title: "BEM FTIK merilis kalender program kerja", slug: "kalender-program-kerja", excerpt: "Lihat agenda organisasi dan perkembangan program kerja yang berjalan pada periode ini.", category: "INFORMASI", published_at: "2026-11-14", cover_color: "navy" },
];

const demoProgramNames = [
  "Tech for Community", "Forum Aspirasi Terbuka", "Engineering Innovation Week",
  "Kelas Persiapan Karier", "Hackathon Solusi Kampus", "Workshop Embedded Systems",
  "Digital Safety Campaign", "Kolaborasi Riset Mahasiswa", "FTIK Creative Lab",
];
const demoPrograms: Program[] = demoProgramNames.map((name, index) => ({
  id: `demo-program-${index + 1}`,
  name,
  description: [
    "Kolaborasi mahasiswa untuk mengenalkan solusi teknologi yang bermanfaat bagi masyarakat.",
    "Ruang dialog mahasiswa untuk menyampaikan masukan dan mengikuti tindak lanjutnya.",
    "Pekan berbagi karya, prototipe, dan gagasan rekayasa dari mahasiswa FTIK.",
    "Sesi pengembangan portofolio dan kesiapan karier di bidang teknologi.",
    "Tantangan kolaboratif untuk merancang solusi digital bagi kebutuhan kampus.",
    "Pengenalan sistem tertanam melalui praktik dan demonstrasi perangkat.",
    "Edukasi kebiasaan aman dan bertanggung jawab di ruang digital.",
    "Temu gagasan dan pendampingan awal bagi kolaborasi riset mahasiswa.",
    "Ruang eksplorasi desain, media, dan prototipe kreatif lintas bidang.",
  ][index],
  department: departments[(index * 2 + 4) % departments.length].name,
  starts_at: `2027-0${Math.floor(index / 2) + 1}-${String(8 + (index % 4) * 5).padStart(2, "0")}`,
  ends_at: null,
  status: index < 6 ? "ongoing" : "planned",
  progress: [72, 58, 43, 35, 28, 18, 0, 0, 0][index],
}));

export const demoVision = "Menjadikan BEM FTIK ruang kolaborasi yang terbuka, responsif, dan berdampak bagi mahasiswa serta masyarakat.";
export const demoMission = "Mendengar dan mengawal aspirasi mahasiswa\nMenghubungkan keahlian teknik dengan kebutuhan nyata\nMenjalankan program secara kolaboratif dan terukur";

export async function getDepartments() {
  const supabase = await createClient();
  if (!supabase) return isLocalDemo ? departments : [];
  const { data, error } = await supabase.from("departments").select("id,name,description,order_index").order("order_index");
  return error ? [] : data ?? [];
}

export async function getNews() {
  const supabase = await createClient();
  if (!supabase) return isLocalDemo ? news : [];
  const { data, error } = await supabase.from("news").select("id,title,slug,excerpt,category,published_at,cover_color").eq("status", "published").order("published_at", { ascending: false }).limit(6);
  return error ? [] : data ?? [];
}

export async function getPrograms() {
  const supabase = await createClient();
  if (!supabase) return isLocalDemo ? demoPrograms : [];
  const { data, error } = await supabase.from("programs").select("id,name,description,starts_at,ends_at,status,progress,departments(name)").order("starts_at");
  if (error || !data) return [];
  return data.map((program) => ({ ...program, department: Array.isArray(program.departments) ? program.departments[0]?.name ?? "BEM FTIK" : (program.departments as { name?: string } | null)?.name ?? "BEM FTIK" })) as Program[];
}

export async function getNewsArticle(slug: string) {
  const supabase = await createClient();
  if (supabase) {
    const { data } = await supabase.from("news").select("id,title,slug,excerpt,body,category,published_at").eq("slug", slug).eq("status", "published").maybeSingle();
    if (data) return data;
  }
  const item = news.find((entry) => entry.slug === slug);
  return item ? { ...item, body: `${item.excerpt}\n\nCatatan ini merupakan konten contoh untuk pratinjau situs BEM FTIK.` } : null;
}

export async function getProgram(id: string) {
  const supabase = await createClient();
  if (!supabase) {
    const program = isLocalDemo ? demoPrograms.find((item) => item.id === id) : null;
    return program ? { ...program, departments: [{ name: program.department }], program_tasks: [
      { id: `${id}-task-1`, title: "Koordinasi awal dan pemetaan kebutuhan", description: "", due_at: program.starts_at, status: "done", profiles: [] },
      { id: `${id}-task-2`, title: "Pelaksanaan kegiatan dan kolaborasi", description: "", due_at: null, status: program.progress >= 50 ? "done" : "in_progress", profiles: [] },
      { id: `${id}-task-3`, title: "Dokumentasi dan evaluasi", description: "", due_at: null, status: "todo", profiles: [] },
    ] } : null;
  }
  const { data } = await supabase.from("programs").select("id,name,description,starts_at,ends_at,status,progress,departments(name),program_tasks(id,title,description,due_at,status,profiles(full_name))").eq("id", id).maybeSingle();
  return data;
}

export async function getDepartment(id: string) {
  const all = await getDepartments();
  const fromFallback = all.find((entry) => entry.id === id);
  if (fromFallback) return fromFallback;
  const supabase = await createClient();
  if (!supabase) return null;
  const { data } = await supabase.from("departments").select("id,name,description,order_index").eq("id", id).maybeSingle();
  return data;
}

export async function getProfileContent() {
  const supabase = await createClient();
  if (!supabase) return isLocalDemo ? { vision: demoVision, mission: demoMission, term_label: "Preview data demo · 2026/2027" } : { vision: "Visi akan ditampilkan setelah pengurus mengisi profil BEM.", mission: "Misi akan ditampilkan setelah pengurus mengisi profil BEM.", term_label: "Periode berjalan" };
  const { data } = await supabase.from("site_settings").select("key,value").in("key", ["vision", "mission", "term_label"]);
  const values = Object.fromEntries((data ?? []).map((row) => [row.key, row.value]));
  return { vision: values.vision || "Visi akan ditampilkan setelah pengurus mengisi profil BEM.", mission: values.mission || "Misi akan ditampilkan setelah pengurus mengisi profil BEM.", term_label: values.term_label || "Periode berjalan" };
}

export const formatDate = (date: string) => new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(date));
