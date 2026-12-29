-- ============================================================================
-- Skema Database & Storage Supabase untuk Web Absensi PLK Bhumisamartha
-- Cara pakai:
-- 1. Buka Dashboard Supabase -> SQL Editor -> New Query
-- 2. Copy-paste seluruh isi file ini lalu klik RUN
-- ============================================================================

-- 1. Tabel Absensi
create table if not exists public.absensi_plk (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  nim text not null,
  prodi text not null,
  sesi text not null default 'Absen Harian',
  status text not null check (status in ('Hadir', 'Izin', 'Sakit')),
  catatan text default '',
  foto_url text,
  tanggal date not null default (now() at time zone 'Asia/Jakarta')::date,
  created_at timestamptz not null default now()
);

-- Index untuk mempercepat filter tanggal & status
create index if not exists idx_absensi_plk_tanggal on public.absensi_plk (tanggal desc, created_at desc);
create index if not exists idx_absensi_plk_status on public.absensi_plk (status);

-- 2. Aktifkan Row Level Security (RLS)
alter table public.absensi_plk enable row level security;

-- Kebijakan akses untuk tim PLK (bisa baca, tambah, dan hapus data absensi)
drop policy if exists "Izinkan baca absensi PLK" on public.absensi_plk;
create policy "Izinkan baca absensi PLK"
  on public.absensi_plk for select
  using (true);

drop policy if exists "Izinkan tambah absensi PLK" on public.absensi_plk;
create policy "Izinkan tambah absensi PLK"
  on public.absensi_plk for insert
  with check (true);

drop policy if exists "Izinkan hapus absensi PLK" on public.absensi_plk;
create policy "Izinkan hapus absensi PLK"
  on public.absensi_plk for delete
  using (true);

-- 3. Storage Bucket untuk Foto Selfie Absensi
insert into storage.buckets (id, name, public)
values ('absensi-foto', 'absensi-foto', true)
on conflict (id) do nothing;

-- Kebijakan Storage: izinkan upload dan lihat foto selfie
drop policy if exists "Izinkan lihat foto absensi" on storage.objects;
create policy "Izinkan lihat foto absensi"
  on storage.objects for select
  using (bucket_id = 'absensi-foto');

drop policy if exists "Izinkan upload foto absensi" on storage.objects;
create policy "Izinkan upload foto absensi"
  on storage.objects for insert
  with check (bucket_id = 'absensi-foto');

drop policy if exists "Izinkan hapus foto absensi" on storage.objects;
create policy "Izinkan hapus foto absensi"
  on storage.objects for delete
  using (bucket_id = 'absensi-foto');

-- 4. Tabel Jadwal Piket Posko (Senin - Minggu)
create table if not exists public.jadwal_piket_plk (
  hari text primary key,
  anggota_nims text[] not null default '{}',
  tugas text default ''
);

alter table public.jadwal_piket_plk enable row level security;

drop policy if exists "Izinkan akses jadwal piket" on public.jadwal_piket_plk;
create policy "Izinkan akses jadwal piket"
  on public.jadwal_piket_plk for all
  using (true)
  with check (true);

-- 5. Tabel Jadwal Pelaksanaan Proker
create table if not exists public.jadwal_proker_plk (
  id uuid primary key default gen_random_uuid(),
  nama_proker text not null,
  kategori text not null default 'Proker Utama',
  tanggal date not null,
  waktu text not null default '09:00 - 11:00 WIB',
  lokasi text not null default 'Posko PLK Tegowanu',
  pj text not null default '',
  status text not null default 'Terjadwal' check (status in ('Terjadwal', 'Berlangsung', 'Selesai')),
  created_at timestamptz not null default now()
);

alter table public.jadwal_proker_plk enable row level security;

drop policy if exists "Izinkan akses jadwal proker" on public.jadwal_proker_plk;
create policy "Izinkan akses jadwal proker"
  on public.jadwal_proker_plk for all
  using (true)
  with check (true);

-- 6. Tabel Jadwal Rapat (Kalender 2027)
create table if not exists public.jadwal_rapat_plk (
  id uuid primary key default gen_random_uuid(),
  judul text not null,
  tanggal date not null,
  waktu text not null default '19:30 WIB',
  lokasi text not null default 'Posko PLK Tegowanu',
  agenda text default '',
  created_at timestamptz not null default now()
);

alter table public.jadwal_rapat_plk enable row level security;

drop policy if exists "Izinkan akses jadwal rapat" on public.jadwal_rapat_plk;
create policy "Izinkan akses jadwal rapat"
  on public.jadwal_rapat_plk for all
  using (true)
  with check (true);
