import { getSupabaseClient, isSupabaseConfigured } from "./supabase";

export type AttendanceStatus = "Hadir" | "Izin" | "Sakit";

export type AttendanceSession =
  | "Absen Harian"
  | "Piket Posko"
  | "Rapat Tim"
  | "Pelaksanaan Proker";

export interface AttendanceRecord {
  id: string;
  nama: string;
  nim: string;
  prodi: string;
  sesi: string;
  status: AttendanceStatus;
  catatan: string;
  foto_url: string | null;
  tanggal: string; // YYYY-MM-DD
  created_at: string;
}

export interface NewAttendanceInput {
  nama: string;
  nim: string;
  prodi: string;
  sesi: AttendanceSession;
  status: AttendanceStatus;
  catatan: string;
  fotoDataUrl: string | null;
}

export const PRODI_OPTIONS = [
  "Teknologi Informasi",
  "Akuntansi",
  "Pendidikan Bahasa dan Sastra Indonesia",
  "Pendidikan IPA",
  "Lainnya",
];

export const SESSION_OPTIONS: AttendanceSession[] = [
  "Absen Harian",
  "Piket Posko",
  "Rapat Tim",
  "Pelaksanaan Proker",
];

const LOCAL_STORAGE_KEY = "plk_bhumisamartha_absensi_v1";

export function getTodayWIB(): string {
  const now = new Date();
  const wib = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  return wib; // YYYY-MM-DD
}

export function formatTimeWIB(isoString: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(isoString));
  } catch {
    return "-";
  }
}

export function formatDateID(dateStr: string): string {
  try {
    const [y, m, d] = dateStr.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    return new Intl.DateTimeFormat("id-ID", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(dt);
  } catch {
    return dateStr;
  }
}

function readLocalRecords(): AttendanceRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalRecords(records: AttendanceRecord[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore quota errors in demo mode
  }
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(",");
  const mimeMatch = header.match(/data:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : "image/jpeg";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

export async function fetchAttendanceRecords(): Promise<{
  records: AttendanceRecord[];
  source: "supabase" | "local";
  error?: string;
}> {
  const supabase = getSupabaseClient();
  if (!supabase || !isSupabaseConfigured) {
    const local = readLocalRecords().sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    return { records: local, source: "local" };
  }

  const { data, error } = await supabase
    .from("absensi_plk")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(500);

  if (error) {
    return {
      records: [],
      source: "supabase",
      error: `Gagal memuat data dari Supabase: ${error.message}`,
    };
  }

  return {
    records: (data as AttendanceRecord[]) || [],
    source: "supabase",
  };
}

export async function submitAttendance(
  input: NewAttendanceInput
): Promise<{ record?: AttendanceRecord; source: "supabase" | "local"; error?: string }> {
  const tanggal = getTodayWIB();
  const supabase = getSupabaseClient();

  if (!supabase || !isSupabaseConfigured) {
    const newRec: AttendanceRecord = {
      id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      nama: input.nama.trim(),
      nim: input.nim.trim(),
      prodi: input.prodi.trim(),
      sesi: input.sesi,
      status: input.status,
      catatan: input.catatan.trim(),
      foto_url: input.fotoDataUrl,
      tanggal,
      created_at: new Date().toISOString(),
    };
    const existing = readLocalRecords();
    writeLocalRecords([newRec, ...existing]);
    return { record: newRec, source: "local" };
  }

  let fotoUrl: string | null = null;

  if (input.fotoDataUrl) {
    try {
      const blob = dataUrlToBlob(input.fotoDataUrl);
      const safeNim = input.nim.replace(/[^a-zA-Z0-9_-]/g, "") || "anggota";
      const filePath = `${tanggal}/${safeNim}-${Date.now()}.jpg`;
      const { error: uploadError } = await supabase.storage
        .from("absensi-foto")
        .upload(filePath, blob, {
          contentType: "image/jpeg",
          upsert: false,
        });

      if (uploadError) {
        return {
          source: "supabase",
          error: `Gagal mengunggah foto ke Supabase Storage: ${uploadError.message}`,
        };
      }

      const { data: pubData } = supabase.storage
        .from("absensi-foto")
        .getPublicUrl(filePath);
      fotoUrl = pubData.publicUrl;
    } catch (err) {
      return {
        source: "supabase",
        error: `Terjadi kesalahan saat memproses foto: ${
          err instanceof Error ? err.message : "Unknown error"
        }`,
      };
    }
  }

  const { data, error } = await supabase
    .from("absensi_plk")
    .insert([
      {
        nama: input.nama.trim(),
        nim: input.nim.trim(),
        prodi: input.prodi.trim(),
        sesi: input.sesi,
        status: input.status,
        catatan: input.catatan.trim(),
        foto_url: fotoUrl,
        tanggal,
      },
    ])
    .select()
    .single();

  if (error) {
    return {
      source: "supabase",
      error: `Gagal menyimpan absensi ke Supabase: ${error.message}`,
    };
  }

  return {
    record: data as AttendanceRecord,
    source: "supabase",
  };
}

export async function deleteAttendanceRecord(
  id: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = getSupabaseClient();
  if (!supabase || !isSupabaseConfigured) {
    const updated = readLocalRecords().filter((r) => r.id !== id);
    writeLocalRecords(updated);
    return { success: true };
  }

  const { error } = await supabase.from("absensi_plk").delete().eq("id", id);
  if (error) {
    return { success: false, error: error.message };
  }
  return { success: true };
}
