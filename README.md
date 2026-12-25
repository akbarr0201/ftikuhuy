# BEM FTIK

Situs publik dan ruang pengurus BEM FTIK berbasis Next.js App Router. Konten publik dan fitur pengelolaan data memerlukan Supabase. Akun demo lokal hanya membuka dashboard preview.

## Menjalankan lokal

Mode development memiliki akun demo lokal: username `ftik-admin` dan sandi `FTIKlokal!2026`. Akun demo hanya aktif tanpa koneksi Supabase, tidak berlaku di production, dan tidak menyimpan perubahan ke database. Ganti kredensial demo pada `.env.local` jika mesin ini dipakai bersama.

1. Gunakan Node.js 20.9 atau yang lebih baru.
2. Jalankan `npm install` lalu `npm run dev`.
3. Buka `http://localhost:3000`.

Untuk memakai data dan fitur pengurus, salin `.env.example` menjadi `.env.local`, lalu isi URL, anon key, dan service role key dari proyek Supabase. Jangan pernah memasukkan service role key ke variabel `NEXT_PUBLIC_*`.

## Menyiapkan Supabase

1. Buat proyek Supabase, lalu jalankan `supabase/schema.sql` di SQL Editor.
2. Isi `.env.local` dengan Project URL, publishable key, dan secret key dari Project Settings → API Keys. Simpan `SUPABASE_SECRET_KEY` hanya di `.env.local` (server-side); jangan commit file ini atau menaruh key itu di variabel `NEXT_PUBLIC_*`.
3. Aktifkan email dan password pada Supabase Auth.
3. Buat akun pertama dari Supabase Auth. Trigger schema membuat username awal dari alamat email. Admin dapat mengubahnya di Dashboard → Akun pengurus.
4. Jadikan akun pertama admin dari SQL Editor menggunakan email akun tersebut, lalu akun selanjutnya bisa dibuat dari Dashboard → Akun pengurus. Contoh perintah promosi akun pertama:

   ```sql
   update public.profiles p
   set role = 'admin', department_id = null
   from auth.users u
   where p.id = u.id and u.email = 'email-admin@kampus.ac.id';
   ```

   Tetapkan departemen untuk ketua departemen dan anggota. Setelah itu, pengurus masuk menggunakan username dan kata sandi.
5. (Opsional) Jalankan `supabase/seed_preview_content.sql` untuk mengisi berita, program kerja, visi/misi, serta departemen contoh. Semua berita dan program ditandai `[CONTOH]`; ganti dengan konten resmi sebelum dipakai sebagai informasi organisasi. File ini idempotent dan tidak menggandakan data saat dijalankan ulang.
6. Setelah `.env.local` diubah, restart server Next.js. `SUPABASE_SECRET_KEY` diperlukan untuk login pengurus dan aksi admin. Variabel lama `SUPABASE_SERVICE_ROLE_KEY` juga masih didukung.

Tabel aspirasi tidak memberi akses baca atau tulis langsung ke anon/authenticated client. Server action memakai secret key untuk mengirim dan melacak kode lacak. Form memakai honeypot dan validasi server; siapkan Cloudflare Turnstile dengan dua variabel Turnstile sebelum situs dibuka luas.

Cadangkan database berkala dengan `scripts/backup.ps1` setelah PostgreSQL client tools tersedia dan `SUPABASE_DB_URL` diatur pada environment. Jadwalkan script ini di Task Scheduler dan simpan hasil `.dump` di lokasi terpisah yang aksesnya dibatasi.

## Ruang lingkup MVP dari PRD

- Publik: profil, visi/misi, departemen, berita terbit, program kerja, dan progres tugas.
- Mahasiswa: mengirim aspirasi anonim dan melacak kode/status.
- Anggota: melihat program dan memperbarui status tugas yang ditugaskan kepadanya.
- Ketua departemen: mengelola program/tugas departemennya dan berita departemen.
- Admin/BPH: mengelola semua departemen, konten, serta tindak lanjut aspirasi.

Tanpa Supabase, mode development menampilkan konten contoh berlabel preview lokal. Setelah Supabase terhubung, halaman publik membaca konten dari database; pengurus perlu mengisi berita, program kerja, visi, dan misi. Rencana deployment Vercel dan pemilihan paket hosting tetap mengikuti catatan kelayakan pada PRD.
