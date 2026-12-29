"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Camera,
  CheckCircle2,
  Clock,
  Edit3,
  FolderKanban,
  Loader2,
  MapPin,
  Plus,
  Save,
  Trash2,
  User,
  X,
} from "lucide-react";
import { CameraCapture } from "@/components/CameraCapture";
import {
  deleteAttendanceRecord,
  fetchAttendanceRecords,
  formatDateID,
  formatTimeWIB,
  submitAttendance,
  type AttendanceRecord,
} from "@/lib/attendance";
import {
  createProkerSchedule,
  deleteProkerSchedule,
  fetchProkerSchedule,
  updateProkerSchedule,
  updateProkerStatus,
  type ProkerScheduleItem,
  type ProkerStatus,
} from "@/lib/schedules";

const KATEGORI_OPTIONS = [
  "Proker Utama",
  "Teknologi Informasi",
  "Akuntansi",
  "Pendidikan Bahasa dan Sastra Indonesia",
  "Pendidikan IPA",
];

export default function ProkerPage() {
  const [items, setItems] = useState<ProkerScheduleItem[]>([]);
  const [prokerRecords, setProkerRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Modal Dokumentasi Foto Proker (bebas upload sebanyak-banyaknya tanpa pilih nama)
  const [photoModalItem, setPhotoModalItem] = useState<ProkerScheduleItem | null>(null);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [photoNote, setPhotoNote] = useState<string>("");
  const [savingPhoto, setSavingPhoto] = useState(false);
  const [photoSuccess, setPhotoSuccess] = useState<string | null>(null);

  const [kategoriFilter, setKategoriFilter] = useState("Semua");
  const [statusFilter, setStatusFilter] = useState("Semua");

  // Form state (default tahun 2027)
  const [namaProker, setNamaProker] = useState("");
  const [kategori, setKategori] = useState(KATEGORI_OPTIONS[0]);
  const [tanggal, setTanggal] = useState("2027-01-10");
  const [waktu, setWaktu] = useState("09:00 - 11:30 WIB");
  const [lokasi, setLokasi] = useState("Posko PLK Tegowanu");
  const [pj, setPj] = useState("");
  const [status, setStatus] = useState<ProkerStatus>("Terjadwal");
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    const [data, absenRes] = await Promise.all([
      fetchProkerSchedule(),
      fetchAttendanceRecords(),
    ]);
    setItems(data);
    setProkerRecords(
      absenRes.records.filter((r) => r.sesi === "Pelaksanaan Proker")
    );
    setLoading(false);
  };

  const openPhotoModal = (item: ProkerScheduleItem) => {
    setPhotoModalItem(item);
    setPhotoDataUrl(null);
    setPhotoNote("");
    setPhotoSuccess(null);
  };

  const getPhotosForProker = (item: ProkerScheduleItem) => {
    const targetName = item.nama_proker.toLowerCase();
    return prokerRecords.filter(
      (r) =>
        r.nama.toLowerCase() === targetName ||
        (r.catatan || "").toLowerCase().includes(targetName)
    );
  };

  const handleSaveProkerPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoModalItem) return;
    if (!photoDataUrl) {
      window.alert("Silakan ambil atau unggah foto dokumentasi proker terlebih dahulu.");
      return;
    }

    const caption = photoNote.trim()
      ? `${photoModalItem.nama_proker} — ${photoNote.trim()}`
      : photoModalItem.nama_proker;

    setSavingPhoto(true);
    setPhotoSuccess(null);
    const res = await submitAttendance({
      nama: photoModalItem.nama_proker,
      nim: "PROKER",
      prodi: photoModalItem.kategori,
      sesi: "Pelaksanaan Proker",
      status: "Hadir",
      catatan: caption,
      fotoDataUrl: photoDataUrl,
    });
    setSavingPhoto(false);

    if (res.error) {
      window.alert(`Gagal menyimpan foto proker: ${res.error}`);
      return;
    }

    // Reset kamera biar bisa langsung tambah foto berikutnya sebanyak-banyaknya
    setPhotoDataUrl(null);
    setPhotoNote("");
    setPhotoSuccess("Foto tersimpan! Silakan ambil/unggah foto lagi jika masih ada.");
    await loadData();
    setTimeout(() => setPhotoSuccess(null), 3000);
  };

  const handleDeleteProkerPhoto = async (photoId: string) => {
    if (!window.confirm("Hapus foto dokumentasi ini?")) return;
    const res = await deleteAttendanceRecord(photoId);
    if (res.success) {
      await loadData();
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (kategoriFilter !== "Semua" && item.kategori !== kategoriFilter) return false;
      if (statusFilter !== "Semua" && item.status !== statusFilter) return false;
      return true;
    });
  }, [items, kategoriFilter, statusFilter]);

  const resetForm = () => {
    setEditingId(null);
    setNamaProker("");
    setKategori(KATEGORI_OPTIONS[0]);
    setTanggal("2027-01-10");
    setWaktu("09:00 - 11:30 WIB");
    setLokasi("Posko PLK Tegowanu");
    setPj("");
    setStatus("Terjadwal");
  };

  const openCreateForm = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditForm = (item: ProkerScheduleItem) => {
    setEditingId(item.id);
    setNamaProker(item.nama_proker);
    setKategori(item.kategori);
    setTanggal(item.tanggal);
    setWaktu(item.waktu);
    setLokasi(item.lokasi);
    setPj(item.pj);
    setStatus(item.status);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaProker.trim() || !tanggal) return;

    const payload = {
      nama_proker: namaProker.trim(),
      kategori,
      tanggal,
      waktu: waktu.trim() || "09:00 - 11:00 WIB",
      lokasi: lokasi.trim() || "Padukuhan Tegowanu",
      pj: pj.trim() || "Tim PLK Bhumisamartha",
      status,
    };

    setSubmitting(true);
    if (editingId) {
      const res = await updateProkerSchedule(editingId, payload);
      setSubmitting(false);
      if (!res.success) {
        window.alert(`Gagal mengubah jadwal proker: ${res.error}`);
        return;
      }
    } else {
      const res = await createProkerSchedule(payload);
      setSubmitting(false);
      if (res.error) {
        window.alert(`Gagal menambah jadwal proker: ${res.error}`);
        return;
      }
    }

    resetForm();
    setShowForm(false);
    await loadData();
  };

  const handleStatusChange = async (id: string, nextStatus: ProkerStatus) => {
    const res = await updateProkerStatus(id, nextStatus);
    if (res.success) {
      setItems((prev) => prev.map((it) => (it.id === id ? { ...it, status: nextStatus } : it)));
    }
  };

  const handleDelete = async (item: ProkerScheduleItem) => {
    if (!window.confirm(`Hapus jadwal proker "${item.nama_proker}"?`)) return;
    const res = await deleteProkerSchedule(item.id);
    if (res.success) {
      setItems((prev) => prev.filter((it) => it.id !== item.id));
    }
  };

  const statusBadge = (st: ProkerStatus) => {
    if (st === "Selesai") return "bg-emerald-50 text-emerald-700 border-emerald-200";
    if (st === "Berlangsung") return "bg-amber-50 text-amber-800 border-amber-300";
    return "bg-sky-50 text-sky-700 border-sky-200";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800 mb-1">
            <FolderKanban className="w-3.5 h-3.5" />
            Agenda Program Kerja 2027
          </div>
          <h1 className="text-2xl font-extrabold text-stone-900 tracking-tight">
            Jadwal Pelaksanaan Proker
          </h1>
          <p className="text-sm text-stone-500">
            Input, edit, dan pantau jadwal pelaksanaan proker utama maupun prodi PLK Bhumisamartha.
          </p>
        </div>

        <button
          type="button"
          onClick={() => (showForm ? setShowForm(false) : openCreateForm())}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#432818] hover:bg-[#2F1B10] text-white text-sm font-semibold shadow-sm transition"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? "Tutup Form" : "Input Jadwal Proker"}
        </button>
      </div>

      {/* Form Input / Edit Proker */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl border border-amber-200 shadow-sm p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-stone-900 text-base">
              {editingId ? "Edit Jadwal Proker" : "Input Jadwal Pelaksanaan Proker"}
            </h2>
            <button
              type="button"
              onClick={() => {
                resetForm();
                setShowForm(false);
              }}
              className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-semibold text-stone-700">Nama Program Kerja *</label>
              <input
                type="text"
                value={namaProker}
                onChange={(e) => setNamaProker(e.target.value)}
                placeholder="Contoh: Digitalisasi Pencatatan Administrasi Pos Ronda"
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-700">Kategori / Prodi</label>
              <select
                value={kategori}
                onChange={(e) => setKategori(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm bg-white focus:border-amber-600 focus:outline-none"
              >
                {KATEGORI_OPTIONS.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-700">Tanggal Pelaksanaan *</label>
              <input
                type="date"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-700">Waktu</label>
              <input
                type="text"
                value={waktu}
                onChange={(e) => setWaktu(e.target.value)}
                placeholder="09:00 - 11:30 WIB"
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-700">Lokasi</label>
              <input
                type="text"
                value={lokasi}
                onChange={(e) => setLokasi(e.target.value)}
                placeholder="Posko / Joglo / Balai Padukuhan"
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-700">Penanggung Jawab (PJ)</label>
              <input
                type="text"
                value={pj}
                onChange={(e) => setPj(e.target.value)}
                placeholder="Contoh: Mitchel Artica & Mukti Risq"
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-700">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ProkerStatus)}
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm bg-white focus:border-amber-600 focus:outline-none"
              >
                <option value="Terjadwal">Terjadwal</option>
                <option value="Berlangsung">Berlangsung</option>
                <option value="Selesai">Selesai</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                resetForm();
                setShowForm(false);
              }}
              className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-sm font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 disabled:opacity-60 text-white text-sm font-semibold"
            >
              <Save className="w-4 h-4" />
              {submitting ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Simpan Jadwal"}
            </button>
          </div>
        </form>
      )}

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-stone-200 p-3.5 flex flex-col sm:flex-row gap-3">
        <select
          value={kategoriFilter}
          onChange={(e) => setKategoriFilter(e.target.value)}
          className="flex-1 rounded-xl border border-stone-300 px-3 py-2 text-sm bg-white focus:border-amber-600 focus:outline-none"
        >
          <option value="Semua">Semua Kategori / Prodi</option>
          {KATEGORI_OPTIONS.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="sm:w-52 rounded-xl border border-stone-300 px-3 py-2 text-sm bg-white focus:border-amber-600 focus:outline-none"
        >
          <option value="Semua">Semua Status</option>
          <option value="Terjadwal">Terjadwal</option>
          <option value="Berlangsung">Berlangsung</option>
          <option value="Selesai">Selesai</option>
        </select>
      </div>

      {/* Daftar Jadwal Proker (dengan tombol Foto Proker & Edit) */}
      {loading ? (
        <div className="p-10 text-center text-sm text-stone-500">Memuat jadwal proker...</div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-200 p-10 text-center text-sm text-stone-500">
          Belum ada jadwal proker pada filter ini.
        </div>
      ) : (
        <div className="space-y-3.5">
          {filtered.map((item) => {
            const docCount = getPhotosForProker(item).length;

            return (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-[#EBE0D5] p-5 shadow-xs hover:border-[#C8923B]/60 transition"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F4ECE3] text-[#432818] border border-[#E5D6C7]">
                      {item.kategori}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusBadge(
                        item.status
                      )}`}
                    >
                      {item.status}
                    </span>
                    {docCount > 0 && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <Camera className="w-3 h-3" />
                        {docCount} foto recap
                      </span>
                    )}
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-[#2A1C14]">
                    {item.nama_proker}
                  </h3>

                  <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[#6E5647]">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="w-3.5 h-3.5 text-[#C8923B]" />
                      {formatDateID(item.tanggal)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#C8923B]" />
                      {item.waktu}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#C8923B]" />
                      {item.lokasi}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-[#C8923B]" />
                      PJ: {item.pj}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <select
                    value={item.status}
                    onChange={(e) =>
                      handleStatusChange(item.id, e.target.value as ProkerStatus)
                    }
                    className="rounded-xl border border-[#DFD1C3] bg-[#FAF7F2] px-2.5 py-2 text-xs font-semibold text-[#3E2518] focus:border-[#653F2A] focus:outline-none"
                    title="Ubah status proker"
                  >
                    <option value="Terjadwal">Terjadwal</option>
                    <option value="Berlangsung">Berlangsung</option>
                    <option value="Selesai">Selesai</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => openPhotoModal(item)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#432818] hover:bg-[#2F1B10] text-white text-xs font-semibold shadow-xs transition"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    Foto Proker
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditForm(item)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-[#FAF5EF] text-[#3E2518] border border-[#DFD1C3] text-xs font-semibold transition"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    className="p-2 rounded-xl text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition"
                    title="Hapus jadwal proker"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
            );
          })}
        </div>
      )}

      {/* Modal Dokumentasi Foto Proker (bebas tambah foto sebanyak-banyaknya tanpa isi nama) */}
      {photoModalItem && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => !savingPhoto && setPhotoModalItem(null)}
        >
          <div
            className="bg-white rounded-3xl border border-[#EBE0D5] max-w-lg w-full shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#3E2518] text-white flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <div className="text-[11px] uppercase tracking-wider text-[#F2D5A7] font-bold">
                  Dokumentasi Foto Proker ({getPhotosForProker(photoModalItem).length} foto)
                </div>
                <h3 className="font-bold text-sm sm:text-base truncate">
                  {photoModalItem.nama_proker}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPhotoModalItem(null)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-5 overflow-y-auto">
              {photoSuccess && (
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>{photoSuccess}</span>
                </div>
              )}

              <form onSubmit={handleSaveProkerPhoto} className="space-y-4">
                <CameraCapture
                  value={photoDataUrl}
                  onChange={setPhotoDataUrl}
                  required
                />

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#3E2518]">
                    Keterangan Foto <span className="text-[#8C7667] font-normal">(opsional)</span>
                  </label>
                  <input
                    type="text"
                    value={photoNote}
                    onChange={(e) => setPhotoNote(e.target.value)}
                    placeholder="Contoh: Sesi foto bareng warga / praktik lapangan..."
                    className="w-full rounded-xl border border-[#DFD1C3] px-3 py-2 text-sm text-[#2A1C14] focus:border-[#653F2A] focus:outline-none"
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setPhotoModalItem(null)}
                    className="px-4 py-2 rounded-full bg-[#F4ECE3] hover:bg-[#EAE0D5] text-[#3E2518] text-xs font-bold"
                  >
                    Selesai / Tutup
                  </button>
                  <button
                    type="submit"
                    disabled={savingPhoto || !photoDataUrl}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#432818] hover:bg-[#2F1B10] disabled:opacity-50 text-white text-xs font-bold shadow-sm"
                  >
                    {savingPhoto ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Menyimpan...
                      </>
                    ) : (
                      <>
                        <Save className="w-3.5 h-3.5" />
                        Simpan Foto ke Recap
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* Galeri Foto Proker Ini */}
              {getPhotosForProker(photoModalItem).length > 0 && (
                <div className="pt-4 border-t border-[#F0E6DC] space-y-2.5">
                  <div className="text-xs font-bold text-[#3E2518]">
                    Foto Tersimpan untuk Proker Ini ({getPhotosForProker(photoModalItem).length})
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    {getPhotosForProker(photoModalItem).map((rec) => (
                      <div
                        key={rec.id}
                        className="relative aspect-square rounded-xl overflow-hidden border border-[#EBE0D5] bg-stone-900 group"
                      >
                        {rec.foto_url && (
                          <img
                            src={rec.foto_url}
                            alt={rec.catatan || rec.nama}
                            className="w-full h-full object-cover"
                          />
                        )}
                        <div className="absolute bottom-0 inset-x-0 bg-black/60 px-1.5 py-1 text-[10px] text-white truncate">
                          {formatTimeWIB(rec.created_at)} WIB
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteProkerPhoto(rec.id)}
                          className="absolute top-1.5 right-1.5 p-1 rounded-lg bg-black/65 hover:bg-rose-600 text-white opacity-0 group-hover:opacity-100 transition"
                          title="Hapus foto"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
