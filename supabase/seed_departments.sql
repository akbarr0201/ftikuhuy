-- Optional starter departments requested for the BEM FTIK Supabase project.
-- Safe to run more than once; existing department rows are preserved.
insert into public.departments (name, description, order_index)
values
  ('PSDM', 'Pengembangan sumber daya mahasiswa dan kaderisasi', 1),
  ('Pengabdian Masyarakat', 'Kolaborasi dan kontribusi nyata untuk masyarakat', 2)
on conflict (name) do nothing;
