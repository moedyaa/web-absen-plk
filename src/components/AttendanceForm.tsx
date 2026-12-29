"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  FileWarning,
  HeartPulse,
  Loader2,
  Send,
  UserCheck,
  AlertCircle,
  BarChart3,
} from "lucide-react";
import { CameraCapture } from "./CameraCapture";
import { getLoggedInMember } from "@/lib/members";
import {
  submitAttendance,
  type AttendanceRecord,
  type AttendanceStatus,
  formatTimeWIB,
} from "@/lib/attendance";

interface AttendanceFormProps {
  onSuccess?: (record: AttendanceRecord) => void;
}

export function AttendanceForm({ onSuccess }: AttendanceFormProps) {
  const [nama, setNama] = useState("");
  const [nim, setNim] = useState("");
  const [prodi, setProdi] = useState("");
  const [fakultas, setFakultas] = useState("");
  const [status, setStatus] = useState<AttendanceStatus>("Hadir");
  const [catatan, setCatatan] = useState("");
  const [fotoDataUrl, setFotoDataUrl] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedRecord, setSavedRecord] = useState<AttendanceRecord | null>(null);
  const [savedSource, setSavedSource] = useState<"supabase" | "local">("local");

  // Kunci otomatis sesuai akun anggota yang sedang login
  useEffect(() => {
    const user = getLoggedInMember();
    if (user) {
      setNama(user.nama);
      setNim(user.nim);
      setProdi(user.prodi);
      setFakultas(user.fakultas);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!nama.trim()) {
      setErrorMsg("Nama lengkap wajib diisi.");
      return;
    }
    if (!nim.trim()) {
      setErrorMsg("NIM wajib diisi.");
      return;
    }
    if (status === "Hadir" && !fotoDataUrl) {
      setErrorMsg("Untuk status Hadir, silakan ambil foto selfie terlebih dahulu.");
      return;
    }
    if ((status === "Izin" || status === "Sakit") && !catatan.trim()) {
      setErrorMsg(`Untuk status ${status}, silakan isi alasan singkat di kolom catatan.`);
      return;
    }

    setSubmitting(true);
    const result = await submitAttendance({
      nama,
      nim,
      prodi,
      sesi: "Absen Harian",
      status,
      catatan,
      fotoDataUrl,
    });
    setSubmitting(false);

    if (result.error || !result.record) {
      setErrorMsg(result.error || "Terjadi kesalahan saat menyimpan absensi.");
      return;
    }

    setSavedRecord(result.record);
    setSavedSource(result.source);
    setCatatan("");
    setFotoDataUrl(null);
    onSuccess?.(result.record);
  };

  if (savedRecord) {
    return (
      <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-6 sm:p-8 text-center space-y-5">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-stone-900">Absensi Berhasil Tercatat!</h2>
          <p className="text-sm text-stone-600">
            Terima kasih, <span className="font-semibold text-stone-900">{savedRecord.nama}</span>.
            Data kehadiranmu sudah tersimpan{" "}
            {savedSource === "supabase" ? "di Supabase Cloud." : "di penyimpanan lokal (Mode Demo)."}
          </p>
        </div>

        <div className="max-w-md mx-auto rounded-2xl bg-stone-50 border border-stone-200 p-4 text-left text-sm space-y-2">
          <div className="flex justify-between">
            <span className="text-stone-500">NIM / Prodi</span>
            <span className="font-semibold text-stone-800 text-right">
              {savedRecord.nim} · {savedRecord.prodi}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-500">Status</span>
            <span className="font-bold text-emerald-700">{savedRecord.status}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-500">Waktu</span>
            <span className="font-semibold text-stone-800">
              {savedRecord.tanggal} · {formatTimeWIB(savedRecord.created_at)} WIB
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => setSavedRecord(null)}
            className="w-full sm:w-auto px-5 py-2.5 rounded-full bg-[#432818] hover:bg-[#2F1B10] text-white text-sm font-semibold transition"
          >
            Isi Absen Lagi
          </button>
          <Link
            href="/rekap"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-sm font-semibold transition"
          >
            <BarChart3 className="w-4 h-4" />
            Lihat Rekap Absensi
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-3xl border border-[#EBE0D5] shadow-sm p-5 sm:p-7 space-y-6"
    >
      <div className="border-b border-stone-100 pb-4">
        <h2 className="text-lg font-bold text-stone-900">Form Absen Harian Anggota PLK</h2>
        <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
          Pilih nama anggota, tentukan status kehadiran, lalu ambil foto selfie langsung.
        </p>
      </div>

      {errorMsg && (
        <div className="flex items-start gap-2.5 rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Identitas (terkunci sesuai akun yang sedang login) */}
      <div className="rounded-2xl bg-[#FAF5EF] border border-[#EBE0D5] px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#8C7667]">
            Absen Sebagai
          </div>
          <div className="font-extrabold text-[#2A1C14] text-base">{nama || "-"}</div>
        </div>
        <div className="sm:text-right">
          <div className="font-mono font-bold text-[#3E2518]">{nim}</div>
          <div className="text-xs text-[#6E5647]">
            {prodi} ({fakultas})
          </div>
        </div>
      </div>

      {/* Status Kehadiran */}
      <div className="space-y-2">
        <label className="text-sm font-semibold text-stone-800">
          Status Kehadiran <span className="text-rose-600">*</span>
        </label>
        <div className="grid grid-cols-3 gap-2.5">
          {(
            [
              {
                key: "Hadir",
                icon: UserCheck,
                activeClass: "border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20",
              },
              {
                key: "Izin",
                icon: FileWarning,
                activeClass: "border-amber-600 bg-amber-50 text-amber-900 ring-2 ring-amber-500/20",
              },
              {
                key: "Sakit",
                icon: HeartPulse,
                activeClass: "border-rose-600 bg-rose-50 text-rose-900 ring-2 ring-rose-500/20",
              },
            ] as const
          ).map(({ key, icon: Icon, activeClass }) => {
            const active = status === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setStatus(key)}
                className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 rounded-2xl border py-3 px-2 text-sm font-semibold transition ${
                  active
                    ? activeClass
                    : "border-stone-200 bg-stone-50/70 text-stone-600 hover:bg-stone-100"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{key}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Kamera Selfie */}
      <CameraCapture
        value={fotoDataUrl}
        onChange={setFotoDataUrl}
        required={status === "Hadir"}
      />

      {/* Catatan */}
      <div className="space-y-1.5">
        <label htmlFor="catatan" className="text-sm font-semibold text-stone-800">
          Catatan / Keterangan{" "}
          {status !== "Hadir" ? (
            <span className="text-rose-600">*</span>
          ) : (
            <span className="text-stone-400 font-normal">(opsional)</span>
          )}
        </label>
        <textarea
          id="catatan"
          rows={2}
          value={catatan}
          onChange={(e) => setCatatan(e.target.value)}
          placeholder={
            status === "Hadir"
              ? "Contoh: Piket pagi posko, persiapan proker UMKM..."
              : `Tuliskan alasan ${status.toLowerCase()} singkat...`
          }
          className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
        />
      </div>

      {/* Submit */}
      <div className="pt-1 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 text-xs text-stone-500">
          <Clock className="w-3.5 h-3.5 text-amber-700" />
          <span>Jam tercatat otomatis sesuai waktu WIB.</span>
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-[#432818] hover:bg-[#2F1B10] disabled:opacity-60 text-white font-bold text-sm shadow-md shadow-[#2B1810]/15 transition"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Menyimpan...
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              Kirim Absensi
            </>
          )}
        </button>
      </div>
    </form>
  );
}
