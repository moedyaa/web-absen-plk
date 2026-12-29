"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Download,
  FileSpreadsheet,
  RefreshCw,
  Search,
  Trash2,
  X,
  Users,
  UserCheck,
  FileWarning,
  HeartPulse,
  ImageIcon,
  Calendar,
  UserX,
  LayoutGrid,
  Table2,
  Printer,
} from "lucide-react";
import { TEAM_MEMBERS } from "@/lib/members";
import {
  deleteAttendanceRecord,
  fetchAttendanceRecords,
  formatDateID,
  formatTimeWIB,
  getTodayWIB,
  SESSION_OPTIONS,
  type AttendanceRecord,
} from "@/lib/attendance";
import { exportToCSV, exportToExcel } from "@/lib/export";

const ADMIN_PIN = process.env.NEXT_PUBLIC_ADMIN_PIN || "2026";

export default function RekapPage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [dateFilter, setDateFilter] = useState<string>(getTodayWIB());
  const [sessionFilter, setSessionFilter] = useState<string>("Semua");
  const [statusFilter, setStatusFilter] = useState<string>("Semua");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [viewMode, setViewMode] = useState<"table" | "gallery">("table");

  const [previewPhoto, setPreviewPhoto] = useState<{ url: string; caption: string } | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    const res = await fetchAttendanceRecords();
    setRecords(res.records);
    if (res.error) setError(res.error);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const filtered = useMemo(() => {
    return records.filter((r) => {
      if (dateFilter && r.tanggal !== dateFilter) return false;
      if (sessionFilter !== "Semua" && r.sesi !== sessionFilter) return false;
      if (statusFilter !== "Semua" && r.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          r.nama.toLowerCase().includes(q) ||
          r.nim.toLowerCase().includes(q) ||
          r.prodi.toLowerCase().includes(q) ||
          (r.catatan || "").toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [records, dateFilter, sessionFilter, statusFilter, searchQuery]);

  const stats = useMemo(() => {
    return {
      total: filtered.length,
      hadir: filtered.filter((r) => r.status === "Hadir").length,
      izin: filtered.filter((r) => r.status === "Izin").length,
      sakit: filtered.filter((r) => r.status === "Sakit").length,
    };
  }, [filtered]);

  const missingMembers = useMemo(() => {
    if (!dateFilter) return [];
    const presentNims = new Set(
      records
        .filter((r) => {
          if (r.tanggal !== dateFilter) return false;
          if (sessionFilter !== "Semua" && r.sesi !== sessionFilter) return false;
          return true;
        })
        .map((r) => r.nim)
    );
    return TEAM_MEMBERS.filter((m) => !presentNims.has(m.nim));
  }, [records, dateFilter, sessionFilter]);

  const photoRecords = useMemo(
    () => filtered.filter((r) => Boolean(r.foto_url)),
    [filtered]
  );

  const handleDownloadPhoto = async (rec: AttendanceRecord) => {
    if (!rec.foto_url) return;
    const safeName = rec.nama.replace(/[^a-zA-Z0-9]+/g, "_");
    const filename = `${rec.tanggal}_${safeName}.jpg`;
    try {
      if (rec.foto_url.startsWith("data:")) {
        const a = document.createElement("a");
        a.href = rec.foto_url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } else {
        const res = await fetch(rec.foto_url);
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
    } catch {
      window.open(rec.foto_url, "_blank");
    }
  };

  const handleDelete = async (rec: AttendanceRecord) => {
    const pin = window.prompt(
      `Masukkan PIN Admin untuk menghapus absen milik ${rec.nama} (default: 2026):`
    );
    if (pin === null) return;
    if (pin.trim() !== ADMIN_PIN) {
      window.alert("PIN salah. Data tidak dihapus.");
      return;
    }
    const res = await deleteAttendanceRecord(rec.id);
    if (!res.success) {
      window.alert(`Gagal menghapus data: ${res.error}`);
      return;
    }
    setRecords((prev) => prev.filter((item) => item.id !== rec.id));
  };

  const statusBadge = (status: string) => {
    if (status === "Hadir")
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    if (status === "Izin")
      return "bg-amber-50 text-amber-800 border-amber-200";
    return "bg-rose-50 text-rose-700 border-rose-200";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900 tracking-tight">
            Rekap Absensi Tim PLK
          </h1>
          <p className="text-sm text-stone-500">
            Pantau kehadiran anggota, cek bukti foto selfie, dan ekspor laporan Excel / CSV.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-stone-100 border border-stone-300 text-stone-700 text-xs sm:text-sm font-semibold transition"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Muat Ulang
          </button>
          <button
            type="button"
            disabled={filtered.length === 0}
            onClick={() => exportToCSV(filtered)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-stone-100 disabled:opacity-50 border border-stone-300 text-stone-800 text-xs sm:text-sm font-semibold transition"
          >
            <Download className="w-4 h-4" />
            CSV
          </button>
          <button
            type="button"
            disabled={filtered.length === 0}
            onClick={() => exportToExcel(filtered)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold shadow-sm transition"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Export Excel (.xlsx)
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-white border border-stone-200 p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-stone-100 text-stone-700 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-stone-500 font-medium">Total Tercatat</div>
            <div className="text-2xl font-extrabold text-stone-900">{stats.total}</div>
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-stone-200 p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-stone-500 font-medium">Hadir</div>
            <div className="text-2xl font-extrabold text-emerald-700">{stats.hadir}</div>
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-stone-200 p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
            <FileWarning className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-stone-500 font-medium">Izin</div>
            <div className="text-2xl font-extrabold text-amber-700">{stats.izin}</div>
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-stone-200 p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center">
            <HeartPulse className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-stone-500 font-medium">Sakit</div>
            <div className="text-2xl font-extrabold text-rose-700">{stats.sakit}</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, NIM, atau prodi..."
              className="w-full rounded-xl border border-stone-300 pl-9 pr-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <div className="relative flex-1">
              <Calendar className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-full rounded-xl border border-stone-300 pl-9 pr-2.5 py-2 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => setDateFilter(dateFilter ? "" : getTodayWIB())}
              className={`px-3 py-2 rounded-xl text-xs font-semibold border transition whitespace-nowrap ${
                !dateFilter
                  ? "bg-amber-700 text-white border-amber-700"
                  : "bg-stone-100 text-stone-700 border-stone-200 hover:bg-stone-200"
              }`}
            >
              {dateFilter ? "Semua" : "Hari Ini"}
            </button>
          </div>

          <select
            value={sessionFilter}
            onChange={(e) => setSessionFilter(e.target.value)}
            className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm bg-white focus:border-amber-600 focus:outline-none"
          >
            <option value="Semua">Semua Sesi</option>
            {SESSION_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm bg-white focus:border-amber-600 focus:outline-none"
          >
            <option value="Semua">Semua Status</option>
            <option value="Hadir">Hadir</option>
            <option value="Izin">Izin</option>
            <option value="Sakit">Sakit</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {/* Panel Belum Absen (aktif saat filter tanggal dipilih) */}
      {dateFilter && !loading && (
        <div className="rounded-2xl bg-white border border-stone-200 p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-stone-800">
              <UserX className="w-4 h-4 text-amber-700" />
              <span>
                Belum Absen ({formatDateID(dateFilter)}
                {sessionFilter !== "Semua" ? ` · ${sessionFilter}` : ""})
              </span>
            </div>
            <span
              className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                missingMembers.length === 0
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              {missingMembers.length === 0
                ? "Lengkap 10/10!"
                : `${missingMembers.length} dari ${TEAM_MEMBERS.length} anggota`}
            </span>
          </div>
          {missingMembers.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {missingMembers.map((m) => (
                <span
                  key={m.nim}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-stone-100 text-stone-700 text-xs font-medium border border-stone-200"
                >
                  {m.nama}
                  <span className="text-stone-400">({m.fakultas})</span>
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Switcher Tabel vs Galeri Foto Recap */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center bg-[#F4ECE3] p-1 rounded-xl border border-[#EBE0D5]">
          <button
            type="button"
            onClick={() => setViewMode("table")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition ${
              viewMode === "table"
                ? "bg-[#432818] text-white shadow-xs"
                : "text-[#5C4638] hover:text-[#2A1C14]"
            }`}
          >
            <Table2 className="w-4 h-4" />
            Tabel Rekap ({filtered.length})
          </button>
          <button
            type="button"
            onClick={() => setViewMode("gallery")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition ${
              viewMode === "gallery"
                ? "bg-[#432818] text-white shadow-xs"
                : "text-[#5C4638] hover:text-[#2A1C14]"
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            Galeri Foto Recap ({photoRecords.length})
          </button>
        </div>

        {viewMode === "gallery" && photoRecords.length > 0 && (
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#432818] hover:bg-[#2F1B10] text-white text-xs sm:text-sm font-semibold shadow-xs transition"
          >
            <Printer className="w-4 h-4" />
            Cetak / Simpan PDF Galeri
          </button>
        )}
      </div>

      {/* Data Table atau Galeri Foto Recap */}
      {viewMode === "gallery" ? (
        <div className="bg-white rounded-3xl border border-[#EBE0D5] shadow-sm p-5 sm:p-6">
          {loading ? (
            <div className="p-10 text-center text-sm text-stone-500">Memuat galeri foto...</div>
          ) : photoRecords.length === 0 ? (
            <div className="p-10 text-center space-y-1">
              <p className="font-semibold text-stone-700">Belum ada foto absensi pada filter ini</p>
              <p className="text-xs text-stone-500">
                Klik tombol <span className="font-semibold">Semua</span> pada filter tanggal untuk
                melihat seluruh dokumentasi foto kegiatan PLK.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {photoRecords.map((rec) => (
                <div
                  key={rec.id}
                  className="rounded-2xl border border-[#EBE0D5] bg-[#FAF7F2] overflow-hidden flex flex-col justify-between group"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setPreviewPhoto({
                        url: rec.foto_url!,
                        caption: `${rec.nama} (${rec.tanggal} · ${formatTimeWIB(
                          rec.created_at
                        )} WIB)`,
                      })
                    }
                    className="aspect-square w-full overflow-hidden bg-stone-900 relative"
                  >
                    <img
                      src={rec.foto_url!}
                      alt={`Foto ${rec.nama}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                  </button>
                  <div className="p-3 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-xs sm:text-sm text-[#2A1C14] truncate">
                          {rec.nama}
                        </div>
                        <div className="text-[11px] text-[#78665A]">
                          {formatDateID(rec.tanggal)} · {formatTimeWIB(rec.created_at)} WIB
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDownloadPhoto(rec)}
                        className="p-1.5 rounded-lg bg-white hover:bg-[#432818] text-[#432818] hover:text-white border border-[#DFD1C3] transition shrink-0"
                        title="Download foto ini"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {rec.catatan && (
                      <p className="text-[11px] text-[#5C4638] line-clamp-2">{rec.catatan}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
      <div className="bg-white rounded-3xl border border-stone-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-stone-500">Memuat data absensi...</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center space-y-1">
            <p className="font-semibold text-stone-700">Belum ada data absensi</p>
            <p className="text-xs text-stone-500">
              Coba klik tombol <span className="font-semibold">Semua</span> pada filter tanggal atau
              isi absen terlebih dahulu.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-stone-50 border-b border-stone-200 text-[11px] uppercase tracking-wider text-stone-500">
                  <th className="py-3 px-4 font-bold">Waktu</th>
                  <th className="py-3 px-4 font-bold">Anggota</th>
                  <th className="py-3 px-4 font-bold">Sesi</th>
                  <th className="py-3 px-4 font-bold">Status</th>
                  <th className="py-3 px-4 font-bold">Bukti Foto</th>
                  <th className="py-3 px-4 font-bold">Catatan</th>
                  <th className="py-3 px-4 font-bold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-sm">
                {filtered.map((rec) => (
                  <tr key={rec.id} className="hover:bg-stone-50/70 transition">
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-semibold text-stone-900">
                        {formatTimeWIB(rec.created_at)} WIB
                      </div>
                      <div className="text-xs text-stone-500">{formatDateID(rec.tanggal)}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-stone-900">{rec.nama}</div>
                      <div className="text-xs text-stone-500">
                        {rec.nim} · {rec.prodi}
                      </div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-stone-700 font-medium">
                      {rec.sesi}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${statusBadge(
                          rec.status
                        )}`}
                      >
                        {rec.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {rec.foto_url ? (
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewPhoto({
                              url: rec.foto_url!,
                              caption: `${rec.nama} (${rec.sesi} · ${rec.tanggal} ${formatTimeWIB(
                                rec.created_at
                              )} WIB)`,
                            })
                          }
                          className="group relative inline-block rounded-xl overflow-hidden border border-stone-200 w-12 h-12"
                          title="Klik untuk memperbesar foto"
                        >
                          <img
                            src={rec.foto_url}
                            alt={`Foto ${rec.nama}`}
                            className="w-full h-full object-cover group-hover:scale-105 transition"
                          />
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-stone-400">
                          <ImageIcon className="w-3.5 h-3.5" />-
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs text-stone-600 max-w-[200px]">
                      {rec.catatan || "-"}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(rec)}
                        className="p-2 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition"
                        title="Hapus data (butuh PIN)"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      )}

      {/* Lightbox Preview Foto */}
      {previewPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewPhoto(null)}
        >
          <div
            className="bg-white rounded-3xl overflow-hidden max-w-lg w-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-stone-200">
              <p className="text-xs sm:text-sm font-semibold text-stone-800 truncate pr-3">
                {previewPhoto.caption}
              </p>
              <button
                type="button"
                onClick={() => setPreviewPhoto(null)}
                className="p-1.5 rounded-lg hover:bg-stone-100 text-stone-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={previewPhoto.url}
              alt={previewPhoto.caption}
              className="w-full max-h-[75vh] object-contain bg-stone-950"
            />
          </div>
        </div>
      )}
    </div>
  );
}
