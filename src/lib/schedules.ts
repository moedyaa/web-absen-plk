import { getSupabaseClient, isSupabaseConfigured } from "./supabase";

export type DayName =
  | "Senin"
  | "Selasa"
  | "Rabu"
  | "Kamis"
  | "Jumat"
  | "Sabtu"
  | "Minggu";

export const DAYS_ORDER: DayName[] = [
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
  "Minggu",
];

export interface PiketScheduleItem {
  hari: DayName;
  anggota_nims: string[];
  tugas: string;
}

export type ProkerStatus = "Terjadwal" | "Berlangsung" | "Selesai";

export interface ProkerScheduleItem {
  id: string;
  nama_proker: string;
  kategori: string;
  tanggal: string; // YYYY-MM-DD
  waktu: string; // e.g. "09:00 - 11:30 WIB"
  lokasi: string;
  pj: string;
  status: ProkerStatus;
  created_at?: string;
}

export interface RapatScheduleItem {
  id: string;
  judul: string;
  tanggal: string; // YYYY-MM-DD (2027)
  waktu: string;
  lokasi: string;
  agenda: string;
  created_at?: string;
}

const PIKET_STORAGE_KEY = "plk_bhumisamartha_jadwal_piket_v1";
const PROKER_STORAGE_KEY = "plk_bhumisamartha_jadwal_proker_v1";
const RAPAT_STORAGE_KEY = "plk_bhumisamartha_jadwal_rapat_2027_v1";

export const DEFAULT_PIKET_SCHEDULE: PiketScheduleItem[] = [
  {
    hari: "Senin",
    anggota_nims: ["24051130090", "24020130110"],
    tugas: "Sapu & pel ruang utama, buang sampah, cek air minum",
  },
  {
    hari: "Selasa",
    anggota_nims: ["24051130091", "24020130102"],
    tugas: "Sapu & pel posko, rapikan peralatan dapur & meja kerja",
  },
  {
    hari: "Rabu",
    anggota_nims: ["24051130088", "24030530102"],
    tugas: "Bersihkan kamar mandi, sapu teras & halaman depan",
  },
  {
    hari: "Kamis",
    anggota_nims: ["24030530066", "24080130006"],
    tugas: "Sapu & pel ruang utama, cek perlengkapan & logistik posko",
  },
  {
    hari: "Jumat",
    anggota_nims: ["24030530085", "24080130004"],
    tugas: "Jumat bersih posko, buang sampah & rapikan kabel/alat",
  },
  {
    hari: "Sabtu",
    anggota_nims: ["24051130090", "24051130091"],
    tugas: "Piket akhir pekan & persiapan kegiatan warga",
  },
  {
    hari: "Minggu",
    anggota_nims: ["24051130088", "24030530066"],
    tugas: "Kerja bakti ringan seluruh posko & cek inventaris",
  },
];

export const DEFAULT_PROKER_SCHEDULE: ProkerScheduleItem[] = [
  {
    id: "proker-umkm-1",
    nama_proker: "Digitalisasi & Pengembangan UMKM (Shopee & IG Bersama)",
    kategori: "Proker Utama",
    tanggal: "2027-01-12",
    waktu: "09:00 - 12:00 WIB",
    lokasi: "Posko PLK / Rumah Pak Dukuh",
    pj: "Tim Gabungan (TI, PBSI, IPA, Akuntansi)",
    status: "Terjadwal",
  },
  {
    id: "proker-banksampah-1",
    nama_proker: "Pendampingan Bank Sampah (Proklim Lestari)",
    kategori: "Proker Utama",
    tanggal: "2027-01-30",
    waktu: "08:30 - 11:00 WIB",
    lokasi: "Posko PLK (Agenda PKK tgl 30)",
    pj: "Tim PLK Bhumisamartha",
    status: "Terjadwal",
  },
  {
    id: "proker-laku-1",
    nama_proker: "LAKU: Laporan Arus Kas Usaha",
    kategori: "Akuntansi",
    tanggal: "2027-01-15",
    waktu: "13:00 - 15:00 WIB",
    lokasi: "Posko PLK Tegowanu",
    pj: "Khairunnisa 'Ul Hayati / Ignatius Haryo Bimo",
    status: "Terjadwal",
  },
  {
    id: "proker-celengan-1",
    nama_proker: "Celengan: Cerdas Mengelola Uang dan Anggaran",
    kategori: "Akuntansi",
    tanggal: "2027-01-18",
    waktu: "15:00 - 16:30 WIB",
    lokasi: "Joglo / SD Kalipenten",
    pj: "Khairunnisa 'Ul Hayati / Ignatius Haryo Bimo",
    status: "Terjadwal",
  },
  {
    id: "proker-ipa-1",
    nama_proker: "Little Green Heroes (Hidroponik Wick System)",
    kategori: "Pendidikan IPA",
    tanggal: "2027-01-24",
    waktu: "09:00 - 11:00 WIB",
    lokasi: "Posko / Lapangan Tegowanu",
    pj: "Rahayu Robiatul Adha / Ahmad Alim / M. Adib",
    status: "Terjadwal",
  },
];

export function getTodayDayNameWIB(): DayName {
  const dayStr = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    weekday: "long",
  }).format(new Date());
  const normalized = dayStr.toLowerCase();
  if (normalized.includes("senin")) return "Senin";
  if (normalized.includes("selasa")) return "Selasa";
  if (normalized.includes("rabu")) return "Rabu";
  if (normalized.includes("kamis")) return "Kamis";
  if (normalized.includes("jumat")) return "Jumat";
  if (normalized.includes("sabtu")) return "Sabtu";
  return "Minggu";
}

// ==================== PIKET POSKO ====================

export async function fetchPiketSchedule(): Promise<PiketScheduleItem[]> {
  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured) {
    const { data, error } = await supabase.from("jadwal_piket_plk").select("*");
    if (!error && data && data.length > 0) {
      const map = new Map<string, PiketScheduleItem>();
      (data as PiketScheduleItem[]).forEach((row) => map.set(row.hari, row));
      return DAYS_ORDER.map(
        (day) =>
          map.get(day) ||
          DEFAULT_PIKET_SCHEDULE.find((d) => d.hari === day) || {
            hari: day,
            anggota_nims: [],
            tugas: "",
          }
      );
    }
  }

  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(PIKET_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length === 7) return parsed;
      }
    } catch {
      // ignore
    }
  }
  return DEFAULT_PIKET_SCHEDULE;
}

export async function savePiketSchedule(
  items: PiketScheduleItem[]
): Promise<{ success: boolean; error?: string }> {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(PIKET_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }

  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured) {
    const { error } = await supabase
      .from("jadwal_piket_plk")
      .upsert(items, { onConflict: "hari" });
    if (error) return { success: false, error: error.message };
  }
  return { success: true };
}

// ==================== PELAKSANAAN PROKER ====================

export async function fetchProkerSchedule(): Promise<ProkerScheduleItem[]> {
  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured) {
    const { data, error } = await supabase
      .from("jadwal_proker_plk")
      .select("*")
      .order("tanggal", { ascending: true });
    if (!error && data) {
      return data as ProkerScheduleItem[];
    }
  }

  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(PROKER_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
  }
  return DEFAULT_PROKER_SCHEDULE;
}

function saveProkerLocal(items: ProkerScheduleItem[]) {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(PROKER_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }
}

export async function createProkerSchedule(
  input: Omit<ProkerScheduleItem, "id" | "created_at">
): Promise<{ item?: ProkerScheduleItem; error?: string }> {
  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured) {
    const { data, error } = await supabase
      .from("jadwal_proker_plk")
      .insert([input])
      .select()
      .single();
    if (error) return { error: error.message };
    return { item: data as ProkerScheduleItem };
  }

  const existing = await fetchProkerSchedule();
  const newItem: ProkerScheduleItem = {
    ...input,
    id: `proker-${Date.now()}`,
    created_at: new Date().toISOString(),
  };
  const updated = [...existing, newItem].sort((a, b) =>
    a.tanggal.localeCompare(b.tanggal)
  );
  saveProkerLocal(updated);
  return { item: newItem };
}

export async function updateProkerSchedule(
  id: string,
  updates: Omit<ProkerScheduleItem, "id" | "created_at">
): Promise<{ success: boolean; error?: string }> {
  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured) {
    const { error } = await supabase
      .from("jadwal_proker_plk")
      .update(updates)
      .eq("id", id);
    if (error) return { success: false, error: error.message };
    return { success: true };
  }

  const existing = await fetchProkerSchedule();
  const updated = existing
    .map((item) => (item.id === id ? { ...item, ...updates } : item))
    .sort((a, b) => a.tanggal.localeCompare(b.tanggal));
  saveProkerLocal(updated);
  return { success: true };
}

export async function updateProkerStatus(
  id: string,
  status: ProkerStatus
): Promise<{ success: boolean; error?: string }> {
  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured) {
    const { error } = await supabase
      .from("jadwal_proker_plk")
      .update({ status })
      .eq("id", id);
    if (error) return { success: false, error: error.message };
    return { success: true };
  }

  const existing = await fetchProkerSchedule();
  const updated = existing.map((item) =>
    item.id === id ? { ...item, status } : item
  );
  saveProkerLocal(updated);
  return { success: true };
}

export async function deleteProkerSchedule(
  id: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured) {
    const { error } = await supabase
      .from("jadwal_proker_plk")
      .delete()
      .eq("id", id);
    if (error) return { success: false, error: error.message };
    return { success: true };
  }

  const existing = await fetchProkerSchedule();
  saveProkerLocal(existing.filter((item) => item.id !== id));
  return { success: true };
}

// ==================== JADWAL RAPAT (KALENDER 2027) ====================

const DEFAULT_RAPAT_SCHEDULE: RapatScheduleItem[] = [
  {
    id: "rapat-2027-1",
    judul: "Rapat Koordinasi Awal & Persiapan Penerjunan",
    tanggal: "2027-01-05",
    waktu: "19:30 WIB",
    lokasi: "Posko PLK Tegowanu",
    agenda: "Finalisasi jadwal proker minggu pertama dan pembagian tugas harian.",
  },
  {
    id: "rapat-2027-2",
    judul: "Evaluasi Mingguan Tim PLK",
    tanggal: "2027-01-12",
    waktu: "20:00 WIB",
    lokasi: "Posko PLK Tegowanu",
    agenda: "Review progres UMKM, Bank Sampah, dan persiapan koordinasi Pak Dukuh.",
  },
];

function saveRapatLocal(items: RapatScheduleItem[]) {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(RAPAT_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }
}

export async function fetchRapatSchedule(): Promise<RapatScheduleItem[]> {
  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured) {
    const { data, error } = await supabase
      .from("jadwal_rapat_plk")
      .select("*")
      .order("tanggal", { ascending: true });
    if (!error && data) {
      return data as RapatScheduleItem[];
    }
  }

  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(RAPAT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
  }
  return DEFAULT_RAPAT_SCHEDULE;
}

export async function createRapatSchedule(
  input: Omit<RapatScheduleItem, "id" | "created_at">
): Promise<{ item?: RapatScheduleItem; error?: string }> {
  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured) {
    const { data, error } = await supabase
      .from("jadwal_rapat_plk")
      .insert([input])
      .select()
      .single();
    if (error) return { error: error.message };
    return { item: data as RapatScheduleItem };
  }

  const existing = await fetchRapatSchedule();
  const newItem: RapatScheduleItem = {
    ...input,
    id: `rapat-${Date.now()}`,
    created_at: new Date().toISOString(),
  };
  const updated = [...existing, newItem].sort((a, b) =>
    a.tanggal.localeCompare(b.tanggal)
  );
  saveRapatLocal(updated);
  return { item: newItem };
}

export async function updateRapatSchedule(
  id: string,
  updates: Omit<RapatScheduleItem, "id" | "created_at">
): Promise<{ success: boolean; error?: string }> {
  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured) {
    const { error } = await supabase
      .from("jadwal_rapat_plk")
      .update(updates)
      .eq("id", id);
    if (error) return { success: false, error: error.message };
    return { success: true };
  }

  const existing = await fetchRapatSchedule();
  const updated = existing
    .map((item) => (item.id === id ? { ...item, ...updates } : item))
    .sort((a, b) => a.tanggal.localeCompare(b.tanggal));
  saveRapatLocal(updated);
  return { success: true };
}

export async function deleteRapatSchedule(
  id: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured) {
    const { error } = await supabase
      .from("jadwal_rapat_plk")
      .delete()
      .eq("id", id);
    if (error) return { success: false, error: error.message };
    return { success: true };
  }

  const existing = await fetchRapatSchedule();
  saveRapatLocal(existing.filter((item) => item.id !== id));
  return { success: true };
}
