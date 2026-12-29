"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit3,
  FileText,
  MapPin,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import {
  createRapatSchedule,
  deleteRapatSchedule,
  fetchRapatSchedule,
  updateRapatSchedule,
  type RapatScheduleItem,
} from "@/lib/schedules";
import { formatDateID } from "@/lib/attendance";

const YEAR = 2027;

const MONTHS_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const WEEKDAYS_SHORT = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

function makeDateStr(year: number, monthIndex: number, day: number) {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

export default function RapatCalendar2027Page() {
  const [items, setItems] = useState<RapatScheduleItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [monthIndex, setMonthIndex] = useState<number>(0); // 0 = Januari 2027
  const [selectedDate, setSelectedDate] = useState<string>("2027-01-05");

  // Input / Edit Form state
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [judul, setJudul] = useState("");
  const [tanggal, setTanggal] = useState("2027-01-05");
  const [waktu, setWaktu] = useState("19:30 WIB");
  const [lokasi, setLokasi] = useState("Posko PLK Tegowanu");
  const [agenda, setAgenda] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    const data = await fetchRapatSchedule();
    setItems(data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  // Bangun grid kalender untuk bulan aktif di tahun 2027
  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(YEAR, monthIndex, 1).getDay(); // 0=Min..6=Sab
    const daysInMonth = new Date(YEAR, monthIndex + 1, 0).getDate();

    const cells: Array<{ day: number | null; dateStr: string | null }> = [];
    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push({ day: null, dateStr: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ day: d, dateStr: makeDateStr(YEAR, monthIndex, d) });
    }
    return cells;
  }, [monthIndex]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, RapatScheduleItem[]>();
    for (const item of items) {
      const arr = map.get(item.tanggal) || [];
      arr.push(item);
      map.set(item.tanggal, arr);
    }
    return map;
  }, [items]);

  const selectedDayEvents = eventsByDate.get(selectedDate) || [];

  const monthPrefix = `${YEAR}-${pad2(monthIndex + 1)}-`;
  const monthEvents = useMemo(
    () => items.filter((it) => it.tanggal.startsWith(monthPrefix)),
    [items, monthPrefix]
  );

  const openCreateForm = (dateStr: string = selectedDate) => {
    setEditingId(null);
    setJudul("");
    setTanggal(dateStr);
    setWaktu("19:30 WIB");
    setLokasi("Posko PLK Tegowanu");
    setAgenda("");
    setShowForm(true);
  };

  const openEditForm = (item: RapatScheduleItem) => {
    setEditingId(item.id);
    setJudul(item.judul);
    setTanggal(item.tanggal);
    setWaktu(item.waktu);
    setLokasi(item.lokasi);
    setAgenda(item.agenda || "");
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!judul.trim() || !tanggal) return;

    const payload = {
      judul: judul.trim(),
      tanggal,
      waktu: waktu.trim() || "19:30 WIB",
      lokasi: lokasi.trim() || "Posko PLK Tegowanu",
      agenda: agenda.trim(),
    };

    setSubmitting(true);
    if (editingId) {
      const res = await updateRapatSchedule(editingId, payload);
      setSubmitting(false);
      if (!res.success) {
        window.alert(`Gagal mengubah jadwal rapat: ${res.error}`);
        return;
      }
    } else {
      const res = await createRapatSchedule(payload);
      setSubmitting(false);
      if (res.error) {
        window.alert(`Gagal menyimpan jadwal rapat: ${res.error}`);
        return;
      }
    }

    // Lompat ke bulan & tanggal yang baru disimpan jika di 2027
    if (tanggal.startsWith("2027-")) {
      const m = Number(tanggal.slice(5, 7)) - 1;
      if (!Number.isNaN(m) && m >= 0 && m <= 11) {
        setMonthIndex(m);
      }
      setSelectedDate(tanggal);
    }

    setShowForm(false);
    setEditingId(null);
    await loadData();
  };

  const handleDelete = async (item: RapatScheduleItem) => {
    if (!window.confirm(`Hapus jadwal rapat "${item.judul}"?`)) return;
    const res = await deleteRapatSchedule(item.id);
    if (res.success) {
      setItems((prev) => prev.filter((it) => it.id !== item.id));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800 mb-1">
            <CalendarDays className="w-3.5 h-3.5" />
            Kalender Rapat 2027
          </div>
          <h1 className="text-2xl font-extrabold text-stone-900 tracking-tight">
            Jadwal Rapat Tim PLK 2027
          </h1>
          <p className="text-sm text-stone-500">
            Klik tanggal pada kalender 2027 untuk melihat, input, atau edit jadwal rapat tim.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openCreateForm(selectedDate)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#432818] hover:bg-[#2F1B10] text-white text-sm font-semibold shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          Input Jadwal Rapat
        </button>
      </div>

      {/* Form Input / Edit Rapat */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl border border-amber-200 shadow-sm p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-stone-900 text-base">
              {editingId ? "Edit Jadwal Rapat" : "Input Jadwal Rapat Baru (2027)"}
            </h2>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
              }}
              className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-semibold text-stone-700">Judul Rapat *</label>
              <input
                type="text"
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
                placeholder="Contoh: Rapat Evaluasi Mingguan / Koordinasi dengan Pak Dukuh"
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-700">Tanggal (2027) *</label>
              <input
                type="date"
                min="2027-01-01"
                max="2027-12-31"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-700">Jam</label>
              <input
                type="text"
                value={waktu}
                onChange={(e) => setWaktu(e.target.value)}
                placeholder="19:30 WIB"
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-semibold text-stone-700">Lokasi / Tempat</label>
              <input
                type="text"
                value={lokasi}
                onChange={(e) => setLokasi(e.target.value)}
                placeholder="Posko PLK Tegowanu / Rumah Pak Dukuh / Google Meet"
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-semibold text-stone-700">
                Agenda / Pembahasan Singkat
              </label>
              <textarea
                rows={2}
                value={agenda}
                onChange={(e) => setAgenda(e.target.value)}
                placeholder="Poin-poin yang akan dibahas..."
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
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
              {submitting ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Simpan Rapat"}
            </button>
          </div>
        </form>
      )}

      {/* Kalender 2027 + Panel Detail Tanggal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Kalender Bulanan 2027 */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-stone-200 shadow-sm p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              disabled={monthIndex === 0}
              onClick={() => setMonthIndex((m) => Math.max(0, m - 1))}
              className="p-2 rounded-xl border border-stone-200 hover:bg-stone-100 disabled:opacity-40 text-stone-700 transition"
              title="Bulan sebelumnya"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2">
              <select
                value={monthIndex}
                onChange={(e) => setMonthIndex(Number(e.target.value))}
                className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-1.5 text-sm sm:text-base font-extrabold text-stone-900 focus:border-amber-600 focus:outline-none"
              >
                {MONTHS_ID.map((mName, idx) => (
                  <option key={mName} value={idx}>
                    {mName} {YEAR}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              disabled={monthIndex === 11}
              onClick={() => setMonthIndex((m) => Math.min(11, m + 1))}
              className="p-2 rounded-xl border border-stone-200 hover:bg-stone-100 disabled:opacity-40 text-stone-700 transition"
              title="Bulan berikutnya"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Nama Hari */}
          <div className="grid grid-cols-7 gap-1.5 text-center">
            {WEEKDAYS_SHORT.map((wd, idx) => (
              <div
                key={wd}
                className={`text-[11px] font-bold uppercase py-1 ${
                  idx === 0 ? "text-rose-600" : "text-stone-400"
                }`}
              >
                {wd}
              </div>
            ))}
          </div>

          {/* Tanggal */}
          <div className="grid grid-cols-7 gap-1.5">
            {calendarCells.map((cell, idx) => {
              if (!cell.day || !cell.dateStr) {
                return <div key={`empty-${idx}`} className="h-12 sm:h-14 rounded-xl" />;
              }
              const dayEvents = eventsByDate.get(cell.dateStr) || [];
              const isSelected = cell.dateStr === selectedDate;
              const isSunday = idx % 7 === 0;

              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() => setSelectedDate(cell.dateStr!)}
                  className={`h-12 sm:h-14 rounded-xl border flex flex-col items-center justify-center relative transition ${
                    isSelected
                      ? "bg-[#432818] text-white border-[#432818] shadow-sm"
                      : dayEvents.length > 0
                      ? "bg-[#F4ECE3] text-[#2A1C14] border-[#C8923B] hover:bg-[#EDE0D1]"
                      : "bg-white text-[#2A1C14] border-[#EBE0D5] hover:bg-[#FAF5EF]"
                  }`}
                >
                  <span
                    className={`text-sm font-bold ${
                      !isSelected && isSunday ? "text-rose-600" : ""
                    }`}
                  >
                    {cell.day}
                  </span>
                  {dayEvents.length > 0 && (
                    <span
                      className={`mt-0.5 text-[10px] font-bold px-1.5 rounded-full ${
                        isSelected
                          ? "bg-white/25 text-white"
                          : "bg-amber-700 text-white"
                      }`}
                    >
                      {dayEvents.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
            <span>
              Total rapat di {MONTHS_ID[monthIndex]} {YEAR}:{" "}
              <strong className="text-stone-800">{monthEvents.length} agenda</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-700 inline-block" />
              Ada jadwal rapat
            </span>
          </div>
        </div>

        {/* Panel Agenda Tanggal Terpilih */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-stone-200 shadow-sm p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-stone-100 pb-3">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                  Agenda Tanggal Terpilih
                </div>
                <h2 className="text-base font-extrabold text-stone-900">
                  {formatDateID(selectedDate)}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => openCreateForm(selectedDate)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold transition"
              >
                <Plus className="w-3.5 h-3.5" />
                Input
              </button>
            </div>

            {loading ? (
              <div className="py-8 text-center text-sm text-stone-500">Memuat jadwal...</div>
            ) : selectedDayEvents.length === 0 ? (
              <div className="py-8 text-center space-y-2">
                <p className="text-sm font-semibold text-stone-700">
                  Belum ada jadwal rapat di tanggal ini
                </p>
                <p className="text-xs text-stone-500">
                  Klik tombol <strong>Input</strong> di atas untuk menambahkan rapat.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {selectedDayEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-stone-900 text-sm leading-snug">
                        {ev.judul}
                      </h3>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditForm(ev)}
                          className="p-1.5 rounded-lg text-stone-500 hover:text-amber-800 hover:bg-amber-100 transition"
                          title="Edit rapat"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(ev)}
                          className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition"
                          title="Hapus rapat"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-stone-600">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-amber-700" />
                        {ev.waktu}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-amber-700" />
                        {ev.lokasi}
                      </span>
                    </div>

                    {ev.agenda && (
                      <p className="text-xs text-stone-600 flex items-start gap-1.5 pt-1 border-t border-stone-200/70">
                        <FileText className="w-3.5 h-3.5 text-stone-400 shrink-0 mt-0.5" />
                        <span>{ev.agenda}</span>
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
