-- Optional sample content for a first production preview.
-- Every article/program is visibly marked [CONTOH], and inserts are idempotent.
insert into public.departments (name, description, order_index)
values
  ('PSDM', 'Pengembangan sumber daya mahasiswa dan kaderisasi', 1),
  ('Pengabdian Masyarakat', 'Kolaborasi dan kontribusi nyata untuk masyarakat', 2)
on conflict (name) do nothing;

with admin_profile as (
  select id from public.profiles where role = 'admin' order by created_at limit 1
), samples(title, slug, excerpt, body, category, cover_color, age_days) as (
  values
    ('[CONTOH] BEM FTIK membuka ruang aspirasi mahasiswa', 'contoh-ruang-aspirasi-mahasiswa', 'Mahasiswa dapat menyampaikan masukan dan memantau tindak lanjut aspirasi melalui kode pelacakan.', 'Konten contoh untuk pratinjau. Ganti dengan rilis resmi BEM FTIK sebelum digunakan sebagai informasi organisasi.', 'CONTOH', 'blue', 1),
    ('[CONTOH] Forum kolaborasi teknologi untuk kampus', 'contoh-forum-kolaborasi-teknologi', 'Mahasiswa lintas bidang bertemu untuk merancang solusi teknologi bagi kebutuhan kampus.', 'Konten contoh untuk pratinjau. Ganti dengan rilis resmi BEM FTIK sebelum digunakan sebagai informasi organisasi.', 'CONTOH', 'cyan', 3),
    ('[CONTOH] Relawan Tech for Community dibuka', 'contoh-relawan-tech-for-community', 'Bawa keahlian rekayasa dan komputasi ke kegiatan belajar bersama masyarakat.', 'Konten contoh untuk pratinjau. Ganti dengan rilis resmi BEM FTIK sebelum digunakan sebagai informasi organisasi.', 'CONTOH', 'navy', 5),
    ('[CONTOH] Rangkuman aspirasi mahasiswa', 'contoh-rangkuman-aspirasi-mahasiswa', 'Catatan isu dan usulan menjadi bahan koordinasi lintas departemen BEM.', 'Konten contoh untuk pratinjau. Ganti dengan rilis resmi BEM FTIK sebelum digunakan sebagai informasi organisasi.', 'CONTOH', 'blue', 7),
    ('[CONTOH] Kelas persiapan karier teknologi', 'contoh-kelas-persiapan-karier', 'Sesi berbagi portofolio, wawancara, dan praktik kerja tim di bidang teknologi.', 'Konten contoh untuk pratinjau. Ganti dengan rilis resmi BEM FTIK sebelum digunakan sebagai informasi organisasi.', 'CONTOH', 'cyan', 9),
    ('[CONTOH] Kalender program kerja BEM FTIK', 'contoh-kalender-program-kerja', 'Lihat contoh agenda dan perkembangan program kerja pada periode organisasi.', 'Konten contoh untuk pratinjau. Ganti dengan rilis resmi BEM FTIK sebelum digunakan sebagai informasi organisasi.', 'CONTOH', 'navy', 11)
)
insert into public.news (title, slug, excerpt, body, category, cover_color, author_id, status, published_at)
select s.title, s.slug, s.excerpt, s.body, s.category, s.cover_color, a.id, 'published', now() - make_interval(days => s.age_days)
from samples s cross join admin_profile a
where not exists (select 1 from public.news n where n.slug = s.slug);

with admin_profile as (
  select id from public.profiles where role = 'admin' order by created_at limit 1
), samples(name, description, department_name, days_after_start) as (
  values
    ('[CONTOH] Forum Aspirasi Terbuka', 'Ruang dialog mahasiswa untuk menyampaikan masukan dan mengikuti tindak lanjutnya.', 'PSDM', 14),
    ('[CONTOH] Tech for Community', 'Kolaborasi mahasiswa untuk mengenalkan solusi teknologi yang bermanfaat bagi masyarakat.', 'Pengabdian Masyarakat', 28),
    ('[CONTOH] Kelas Pengembangan Karier Digital', 'Sesi pengembangan portofolio dan kesiapan karier di bidang teknologi.', 'PSDM', 42)
)
insert into public.programs (name, description, department_id, starts_at, status, progress, created_by)
select s.name, s.description, d.id, current_date + s.days_after_start, 'planned', 0, a.id
from samples s
join public.departments d on d.name = s.department_name
cross join admin_profile a
where not exists (select 1 from public.programs p where p.name = s.name);

insert into public.site_settings (key, value)
values
  ('vision', 'CONTOH: Menjadikan BEM FTIK ruang kolaborasi yang terbuka, responsif, dan berdampak.'),
  ('mission', E'CONTOH: Mendengar dan mengawal aspirasi mahasiswa\nCONTOH: Menghubungkan keahlian teknik dengan kebutuhan nyata\nCONTOH: Menjalankan program secara kolaboratif dan terukur')
on conflict (key) do update
set value = excluded.value
where trim(public.site_settings.value) = '';
