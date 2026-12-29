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
import { TEAM_MEMBERS } from "@/lib/members";
import {
  PRODI_OPTIONS,
  submitAttendance,
  type AttendanceRecord,
  type AttendanceStatus,
  formatTimeWIB,
} from "@/lib/attendance";

const PROFILE_STORAGE_KEY = "plk_bhumisamartha_last_profile_v1";

interface AttendanceFormProps {
  onSuccess?: (record: AttendanceRecord) => void;
}

export function AttendanceForm({ onSuccess }: AttendanceFormProps) {
  const [selectedNim, setSelectedNim] = useState<string>("");
  const [isManual, setIsManual] = useState(false);
  const [nama, setNama] = useState("");
  const [nim, setNim] = useState("");
  const [prodi, setProdi] = useState(PRODI_OPTIONS[0]);
  const [fakultas, setFakultas] = useState("FT");
  const [status, setStatus] = useState<AttendanceStatus>("Hadir");
  const [catatan, setCatatan] = useState("");
  const [fotoDataUrl, setFotoDataUrl] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedRecord, setSavedRecord] = useState<AttendanceRecord | null>(null);
  const [savedSource, setSavedSource] = useState<"supabase" | "local">("local");

  const applyMemberByNim = (memberNim: string) => {
    if (memberNim === "__manual__") {
      setSelectedNim("__manual__");
      setIsManual(true);
      setNama("");
      setNim("");
      setProdi(PRODI_OPTIONS[0]);
      setFakultas("");
      return;
    }
    const found = TEAM_MEMBERS.find((m) => m.nim === memberNim);
    if (found) {
      setSelectedNim(found.nim);
      setIsManual(false);
      setNama(found.nama);
      setNim(found.nim);
      setProdi(found.prodi);
      setFakultas(found.fakultas);
    } else {
      setSelectedNim("");
      setIsManual(false);
      setNama("");
      setNim("");
      setFakultas("");
    }
  };

  // Ingat profil terakhir supaya anggota tidak perlu pilih/ketik ulang tiap hari
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(PROFILE_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const match = TEAM_MEMBERS.find((m) => m.nim === parsed.nim);
        if (match) {
          setSelectedNim(match.nim);
          setIsManual(false);
          setNama(match.nama);
          setNim(match.nim);
          setProdi(match.prodi);
          setFakultas(match.fakultas);
        } else if (parsed.nama || parsed.nim) {
          setSelectedNim("__manual__");
          setIsManual(true);
          if (parsed.nama) setNama(parsed.nama);
          if (parsed.nim) setNim(parsed.nim);
          if (parsed.prodi) setProdi(parsed.prodi);
        }
      }
    } catch {
      // ignore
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

    try {
      window.localStorage.setItem(
        PROFILE_STORAGE_KEY,
        JSON.stringify({ nama: nama.trim(), nim: nim.trim(), prodi })
      );
    } catch {
      // ignore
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

      {/* Identitas */}
      <div className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="anggota" className="text-sm font-semibold text-stone-800">
            Pilih Anggota PLK Bhumisamartha <span className="text-rose-600">*</span>
          </label>
          <select
            id="anggota"
            value={selectedNim}
            onChange={(e) => applyMemberByNim(e.target.value)}
            className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            required
          >
            <option value="">-- Pilih nama anggota --</option>
            {TEAM_MEMBERS.map((m) => (
              <option key={m.nim} value={m.nim}>
                {m.no}. {m.nama} ({m.prodi})
              </option>
            ))}
            <option value="__manual__">+ Lainnya / Input Manual</option>
          </select>
        </div>

        {/* Kartu info otomatis saat anggota dipilih */}
        {!isManual && selectedNim && (
          <div className="rounded-2xl bg-amber-50/70 border border-amber-200/80 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <div>
              <span className="text-stone-500">NIM: </span>
              <span className="font-mono font-bold text-stone-900">{nim}</span>
            </div>
            <div>
              <span className="text-stone-500">Prodi: </span>
              <span className="font-semibold text-stone-900">
                {prodi} ({fakultas})
              </span>
            </div>
          </div>
        )}

        {/* Input manual jika memilih Lainnya */}
        {isManual && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div className="space-y-1.5">
              <label htmlFor="nama" className="text-sm font-semibold text-stone-800">
                Nama Lengkap <span className="text-rose-600">*</span>
              </label>
              <input
                id="nama"
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Nama lengkap"
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="nim" className="text-sm font-semibold text-stone-800">
                NIM <span className="text-rose-600">*</span>
              </label>
              <input
                id="nim"
                type="text"
                value={nim}
                onChange={(e) => setNim(e.target.value)}
                placeholder="Nomor Induk Mahasiswa"
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prodi" className="text-sm font-semibold text-stone-800">
                Program Studi
              </label>
              <select
                id="prodi"
                value={prodi}
                onChange={(e) => setProdi(e.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              >
                {PRODI_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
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
