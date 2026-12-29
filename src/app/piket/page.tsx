"use client";

import { useEffect, useState } from "react";
import {
  CalendarCheck,
  Check,
  Edit3,
  Home,
  Plus,
  Save,
  Sparkles,
  X,
} from "lucide-react";
import {
  DAYS_ORDER,
  fetchPiketSchedule,
  getTodayDayNameWIB,
  savePiketSchedule,
  type DayName,
  type PiketScheduleItem,
} from "@/lib/schedules";
import { TEAM_MEMBERS } from "@/lib/members";

export default function PiketPage() {
  const [schedule, setSchedule] = useState<PiketScheduleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingDay, setEditingDay] = useState<DayName | "ALL" | null>(null);
  const [showInputForm, setShowInputForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // Quick Input Form state
  const [inputDay, setInputDay] = useState<DayName>("Senin");
  const [inputNims, setInputNims] = useState<string[]>([]);
  const [inputTugas, setInputTugas] = useState("");

  const todayName = getTodayDayNameWIB();

  useEffect(() => {
    fetchPiketSchedule().then((data) => {
      setSchedule(data);
      setLoading(false);
    });
  }, []);

  const todayItem = schedule.find((s) => s.hari === todayName);

  const getMemberName = (nim: string) => {
    const m = TEAM_MEMBERS.find((x) => x.nim === nim);
    return m ? m.nama : nim;
  };

  const getMemberFakultas = (nim: string) => {
    const m = TEAM_MEMBERS.find((x) => x.nim === nim);
    return m ? m.fakultas : "";
  };

  const toggleMemberForDay = (hari: DayName, nim: string) => {
    setSchedule((prev) =>
      prev.map((item) => {
        if (item.hari !== hari) return item;
        const exists = item.anggota_nims.includes(nim);
        return {
          ...item,
          anggota_nims: exists
            ? item.anggota_nims.filter((n) => n !== nim)
            : [...item.anggota_nims, nim],
        };
      })
    );
  };

  const updateTugasForDay = (hari: DayName, tugas: string) => {
    setSchedule((prev) =>
      prev.map((item) => (item.hari === hari ? { ...item, tugas } : item))
    );
  };

  const openInputForm = (day: DayName = "Senin") => {
    const existing = schedule.find((s) => s.hari === day);
    setInputDay(day);
    setInputNims(existing ? [...existing.anggota_nims] : []);
    setInputTugas(existing ? existing.tugas : "");
    setEditingDay(null);
    setShowInputForm(true);
  };

  const handleSelectInputDay = (day: DayName) => {
    const existing = schedule.find((s) => s.hari === day);
    setInputDay(day);
    setInputNims(existing ? [...existing.anggota_nims] : []);
    setInputTugas(existing ? existing.tugas : "");
  };

  const handleSave = async (updatedList: PiketScheduleItem[] = schedule) => {
    setSaving(true);
    setSavedNotice(null);
    const res = await savePiketSchedule(updatedList);
    setSaving(false);
    if (res.success) {
      setSchedule(updatedList);
      setEditingDay(null);
      setShowInputForm(false);
      setSavedNotice("Jadwal piket posko berhasil disimpan!");
      setTimeout(() => setSavedNotice(null), 3500);
    } else {
      window.alert(`Gagal menyimpan jadwal piket: ${res.error}`);
    }
  };

  const handleInputSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const updated = schedule.map((item) =>
      item.hari === inputDay
        ? { ...item, anggota_nims: inputNims, tugas: inputTugas.trim() }
        : item
    );
    await handleSave(updated);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800 mb-1">
            <Home className="w-3.5 h-3.5" />
            Jadwal Internal Posko
          </div>
          <h1 className="text-2xl font-extrabold text-stone-900 tracking-tight">
            Jadwal Piket Posko PLK
          </h1>
          <p className="text-sm text-stone-500">
            Pembagian tugas piket harian Senin–Minggu untuk 10 anggota PLK Bhumisamartha.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {editingDay ? (
            <>
              <button
                type="button"
                onClick={async () => {
                  const fresh = await fetchPiketSchedule();
                  setSchedule(fresh);
                  setEditingDay(null);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-stone-100 border border-stone-300 text-stone-700 text-sm font-semibold transition"
              >
                <X className="w-4 h-4" />
                Batal
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave(schedule)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-semibold shadow-sm transition"
              >
                <Save className="w-4 h-4" />
                {saving ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => openInputForm(todayName)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#432818] hover:bg-[#2F1B10] text-white text-sm font-semibold shadow-sm transition"
              >
                <Plus className="w-4 h-4" />
                Input Jadwal
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowInputForm(false);
                  setEditingDay("ALL");
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-stone-100 border border-stone-300 text-stone-800 text-sm font-semibold transition"
              >
                <Edit3 className="w-4 h-4" />
                Edit Semua
              </button>
            </>
          )}
        </div>
      </div>

      {savedNotice && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-medium text-emerald-800 flex items-center gap-2">
          <Check className="w-4 h-4" />
          {savedNotice}
        </div>
      )}

      {/* Form Input Jadwal Piket */}
      {showInputForm && (
        <form
          onSubmit={handleInputSubmit}
          className="bg-white rounded-3xl border border-amber-200 shadow-sm p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-stone-900 text-base">Input / Atur Piket Per Hari</h2>
            <button
              type="button"
              onClick={() => setShowInputForm(false)}
              className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700">Pilih Hari</label>
              <select
                value={inputDay}
                onChange={(e) => handleSelectInputDay(e.target.value as DayName)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
              >
                {DAYS_ORDER.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700">Rincian Tugas Piket</label>
              <input
                type="text"
                value={inputTugas}
                onChange={(e) => setInputTugas(e.target.value)}
                placeholder="Contoh: Sapu, pel ruang utama, buang sampah"
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-stone-700">
              Pilih Petugas Piket ({inputNims.length} dipilih)
            </label>
            <div className="flex flex-wrap gap-2">
              {TEAM_MEMBERS.map((m) => {
                const selected = inputNims.includes(m.nim);
                return (
                  <button
                    key={m.nim}
                    type="button"
                    onClick={() =>
                      setInputNims((prev) =>
                        prev.includes(m.nim)
                          ? prev.filter((n) => n !== m.nim)
                          : [...prev, m.nim]
                      )
                    }
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                      selected
                        ? "bg-amber-700 text-white border-amber-700"
                        : "bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100"
                    }`}
                  >
                    {m.nama} ({m.fakultas})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowInputForm(false)}
              className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-sm font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 disabled:opacity-60 text-white text-sm font-semibold"
            >
              <Save className="w-4 h-4" />
              {saving ? "Menyimpan..." : `Simpan Piket ${inputDay}`}
            </button>
          </div>
        </form>
      )}

      {/* Highlight Piket Hari Ini (tanpa tombol absen) */}
      {!loading && todayItem && (
        <section className="rounded-3xl bg-gradient-to-r from-[#3B2315] via-[#4E2F1E] to-[#6B4226] text-white p-5 sm:p-6 shadow-md">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-amber-100 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              Petugas Piket Hari Ini · {todayItem.hari}
            </div>
            <div className="flex flex-wrap gap-2 pt-0.5">
              {todayItem.anggota_nims.length > 0 ? (
                todayItem.anggota_nims.map((nim) => (
                  <span
                    key={nim}
                    className="px-3 py-1.5 rounded-xl bg-white/15 border border-white/20 text-sm font-bold"
                  >
                    {getMemberName(nim)}
                  </span>
                ))
              ) : (
                <span className="text-sm text-amber-100/80">
                  Belum ada petugas yang ditentukan untuk hari ini.
                </span>
              )}
            </div>
            {todayItem.tugas && (
              <p className="text-xs sm:text-sm text-amber-100/90">
                <span className="font-semibold">Tugas:</span> {todayItem.tugas}
              </p>
            )}
          </div>
        </section>
      )}

      {/* Grid Jadwal Mingguan */}
      {loading ? (
        <div className="p-10 text-center text-sm text-stone-500">Memuat jadwal piket...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {schedule.map((item) => {
            const isToday = item.hari === todayName;
            const isEditingThis = editingDay === "ALL" || editingDay === item.hari;

            return (
              <div
                key={item.hari}
                className={`rounded-2xl bg-white border p-5 space-y-3 transition ${
                  isToday
                    ? "border-amber-500 ring-2 ring-amber-500/15 shadow-sm"
                    : "border-stone-200"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CalendarCheck
                      className={`w-4 h-4 ${isToday ? "text-amber-700" : "text-stone-400"}`}
                    />
                    <h2 className="font-bold text-stone-900 text-base">{item.hari}</h2>
                    {isToday && (
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                        Hari Ini
                      </span>
                    )}
                  </div>

                  {!editingDay && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowInputForm(false);
                        setEditingDay(item.hari);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-stone-600 hover:text-amber-800 hover:bg-amber-50 border border-stone-200 transition"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit
                    </button>
                  )}
                </div>

                {isEditingThis ? (
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                      {TEAM_MEMBERS.map((m) => {
                        const selected = item.anggota_nims.includes(m.nim);
                        return (
                          <button
                            key={m.nim}
                            type="button"
                            onClick={() => toggleMemberForDay(item.hari, m.nim)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
                              selected
                                ? "bg-amber-700 text-white border-amber-700"
                                : "bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100"
                            }`}
                          >
                            {m.nama.split(" ")[0]} {m.nama.split(" ")[1] || ""}
                          </button>
                        );
                      })}
                    </div>
                    <input
                      type="text"
                      value={item.tugas}
                      onChange={(e) => updateTugasForDay(item.hari, e.target.value)}
                      placeholder="Tugas piket hari ini..."
                      className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs text-stone-800 focus:border-amber-600 focus:outline-none"
                    />
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap gap-1.5">
                      {item.anggota_nims.length > 0 ? (
                        item.anggota_nims.map((nim) => (
                          <span
                            key={nim}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-stone-100 text-stone-800 text-xs font-semibold border border-stone-200"
                          >
                            {getMemberName(nim)}
                            {getMemberFakultas(nim) && (
                              <span className="text-stone-400 font-normal">
                                ({getMemberFakultas(nim)})
                              </span>
                            )}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-stone-400 italic">
                          Belum ada petugas terjadwal
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-stone-600 leading-relaxed">
                      <span className="font-semibold text-stone-700">Tugas:</span>{" "}
                      {item.tugas || "-"}
                    </p>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
