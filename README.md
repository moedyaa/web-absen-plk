# Web Absensi Tim PLK Bhumisamartha

Aplikasi web absensi online untuk tim mahasiswa **PLK Bhumisamartha** (Padukuhan Tegowanu, Kalurahan Kaliagung, Kapanewon Sentolo, Kulon Progo) berbasis **Next.js (App Router) + Tailwind CSS + Supabase**.

## Fitur Utama
- **Form Absensi Cepat:** Input Nama, NIM, Program Studi, Jenis Sesi (*Absen Harian, Piket Posko, Rapat Tim, Pelaksanaan Proker*), Status (*Hadir, Izin, Sakit*), dan Catatan. Profil terakhir otomatis tersimpan di HP anggota.
- **Kamera Selfie Langsung + Watermark WIB:** Ambil bukti foto langsung dari kamera depan/belakang (atau galeri HP), otomatis diberi stempel waktu WIB dan dikompresi ringan agar hemat kuota & storage.
- **Halaman Rekap & Ekspor Excel/CSV:** Filter berdasarkan tanggal, sesi, status, atau nama; klik foto untuk memperbesar; hapus data dilindungi PIN; serta ekspor 1-klik ke `.xlsx` (Excel) dan `.csv`.
- **Mode Demo Lokal Otomatis:** Bisa langsung dites secara lokal tanpa perlu setup Supabase dulu. Begitu `.env.local` diisi, otomatis tersambung ke Supabase Cloud.

---

## Cara Menjalankan di Laptop (Lokal)
```bash
npm install
npm run dev
```
Buka `http://localhost:3000`.

---

## Cara Menyambungkan ke Supabase (Gratis, ±3 Menit)
1. Buat akun & proyek baru di [supabase.com](https://supabase.com).
2. Buka menu **SQL Editor** → **New Query**, lalu copy-paste seluruh isi file `supabase/schema.sql` dan klik **Run**.
   *(Skrip ini otomatis membuat tabel `absensi_plk`, kebijakan akses, dan bucket Storage `absensi-foto`.)*
3. Buka **Project Settings → API**, salin **Project URL** dan **anon public key**.
4. Salin `.env.example` menjadi `.env.local`, lalu isi nilainya:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
   NEXT_PUBLIC_ADMIN_PIN=2026
   ```
5. Restart `npm run dev` — badge di pojok kanan atas akan berubah menjadi **Supabase Aktif**.

## Deploy Gratis ke Vercel
1. Push folder `web-absen-plk` ke GitHub.
2. Import repo di [vercel.com](https://vercel.com).
3. Masukkan 3 Environment Variables di atas (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_ADMIN_PIN`).
4. Klik **Deploy** — selesai! Link Vercel siap dibagikan ke grup WA tim PLK (HTTPS aktif sehingga kamera HP langsung berjalan mulus).
