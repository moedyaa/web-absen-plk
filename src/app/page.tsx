"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  Code2,
  History,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import {
  fetchAttendanceRecords,
  formatDateID,
  formatTimeWIB,
  getTodayWIB,
  type AttendanceRecord,
} from "@/lib/attendance";
import { TEAM_MEMBERS } from "@/lib/members";
import {
  fetchPiketSchedule,
  fetchProkerSchedule,
  fetchRapatSchedule,
  getTodayDayNameWIB,
  type PiketScheduleItem,
  type ProkerScheduleItem,
  type RapatScheduleItem,
} from "@/lib/schedules";

const ACTIVE_USER_KEY = "plk_bhumisamartha_active_nim_v1";

export default function DashboardPage() {
  const [activeNim, setActiveNim] = useState<string>(TEAM_MEMBERS[0].nim);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [todayPiket, setTodayPiket] = useState<PiketScheduleItem | null>(null);
  const [nextProker, setNextProker] = useState<ProkerScheduleItem | null>(null);
  const [nextRapat, setNextRapat] = useState<RapatScheduleItem | null>(null);

  const todayStr = getTodayWIB();
  const todayDayName = getTodayDayNameWIB();

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(ACTIVE_USER_KEY);
      if (saved && TEAM_MEMBERS.some((m) => m.nim === saved)) {
        setActiveNim(saved);
      }
    } catch {
      // ignore
    }

    const onMemberChanged = (e: Event) => {
      const custom = e as CustomEvent<string>;
      if (custom.detail) setActiveNim(custom.detail);
    };
    window.addEventListener("plk-active-member-changed", onMemberChanged);

    fetchAttendanceRecords().then((res) => setRecords(res.records));
    fetchPiketSchedule().then((list) => {
      setTodayPiket(list.find((item) => item.hari === todayDayName) || null);
    });
    fetchProkerSchedule().then((list) => {
      setNextProker(list.find((item) => item.status !== "Selesai") || list[0] || null);
    });
    fetchRapatSchedule().then((list) => {
      setNextRapat(list[0] || null);
    });

    return () => {
      window.removeEventListener("plk-active-member-changed", onMemberChanged);
    };
  }, [todayDayName]);

  const activeMember =
    TEAM_MEMBERS.find((m) => m.nim === activeNim) || TEAM_MEMBERS[0];

  const todayUniqueCount = useMemo(() => {
    return new Set(
      records.filter((r) => r.tanggal === todayStr).map((r) => r.nim)
    ).size;
  }, [records, todayStr]);

  const missingCount = Math.max(0, TEAM_MEMBERS.length - todayUniqueCount);

  // Riwayat absen milik profil aktif, atau fallback ke 5 absen terbaru tim jika profil belum pernah absen
  const recentHistory = useMemo(() => {
    const mine = records.filter((r) => r.nim === activeNim).slice(0, 4);
    if (mine.length > 0) return { isMine: true, list: mine };
    return { isMine: false, list: records.slice(0, 4) };
  }, [records, activeNim]);

  const todayShortDate = useMemo(() => {
    try {
      return new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Jakarta",
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date());
    } catch {
      return todayStr;
    }
  }, [todayStr]);

  const todayLongDate = useMemo(() => {
    try {
      return new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Jakarta",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date());
    } catch {
      return todayStr;
    }
  }, [todayStr]);

  const statusPill = (status: string) => {
    if (status === "Hadir")
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    if (status === "Izin")
      return "bg-amber-50 text-amber-800 border-amber-200";
    return "bg-rose-50 text-rose-700 border-rose-200";
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner (Coklat Tua Elegan seperti referensi) */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#3B2315] via-[#4E2F1E] to-[#6B4226] text-white px-6 sm:px-8 py-7 shadow-md">
        <div className="pointer-events-none absolute -right-10 -top-12 w-56 h-56 rounded-full bg-white/[0.06]" />
        <div className="pointer-events-none absolute right-24 -bottom-16 w-44 h-44 rounded-full bg-[#C8923B]/[0.14]" />

        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Selamat Datang, {activeMember.nama.split(" ")[0]}!
            </h1>
            <p className="text-sm sm:text-base text-[#EFE2D5] flex items-center gap-1.5">
              <span>Tetap semangat menjalankan kegiatan PLK hari ini</span>
              <Sparkles className="w-4 h-4 text-[#F3C669] shrink-0" />
            </p>
          </div>

          <div className="hidden sm:flex w-16 h-16 rounded-2xl bg-white/95 p-2 shadow-lg items-center justify-center shrink-0">
            <img
              src="/logo-bhumisamartha.png"
              alt="Logo Bhūmi Samartha"
              className="w-full h-full object-contain"
            />
          </div>
        </div>
      </section>

      {/* 4 KPI Stat Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl bg-white border border-[#EBE0D5] p-4 flex items-center gap-3.5 shadow-xs">
          <div className="w-11 h-11 rounded-2xl bg-[#F4ECE3] text-[#432818] flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-2xl font-extrabold text-[#2A1C14] leading-none">
              {TEAM_MEMBERS.length}
            </div>
            <div className="text-xs text-[#78665A] mt-1 font-medium">Total Anggota</div>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#EBE0D5] p-4 flex items-center gap-3.5 shadow-xs">
          <div className="w-11 h-11 rounded-2xl bg-[#F4ECE3] text-[#432818] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-2xl font-extrabold text-[#2A1C14] leading-none">
              {todayUniqueCount}
            </div>
            <div className="text-xs text-[#78665A] mt-1 font-medium">
              Sudah Absen Hari Ini
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#EBE0D5] p-4 flex items-center gap-3.5 shadow-xs">
          <div className="w-11 h-11 rounded-2xl bg-[#F4ECE3] text-[#432818] flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-2xl font-extrabold text-[#2A1C14] leading-none">
              {missingCount}
            </div>
            <div className="text-xs text-[#78665A] mt-1 font-medium">Belum Absen</div>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#EBE0D5] p-4 flex items-center gap-3.5 shadow-xs">
          <div className="w-11 h-11 rounded-2xl bg-[#F4ECE3] text-[#432818] flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-base sm:text-lg font-extrabold text-[#2A1C14] leading-tight truncate">
              {todayShortDate}
            </div>
            <div className="text-xs text-[#78665A] mt-0.5 font-medium">
              Kegiatan Hari Ini
            </div>
          </div>
        </div>
      </section>

      {/* 4 Feature Action Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: "Absen",
            desc: "Lakukan selfie untuk mencatat kehadiran hari ini.",
            cta: "Mulai Absen",
            href: "/absen",
            icon: Camera,
          },
          {
            title: "Piket Posko",
            desc: "Lihat dan atur jadwal piket harian posko.",
            cta: "Lihat Jadwal",
            href: "/piket",
            icon: ShieldCheck,
          },
          {
            title: "Proker",
            desc: "Pantau progres dan jadwal program kerja tim.",
            cta: "Lihat Proker",
            href: "/proker",
            icon: Code2,
          },
          {
            title: "Rapat",
            desc: "Lihat kalender 2027 dan jadwal rapat tim.",
            cta: "Lihat Rapat",
            href: "/rapat",
            icon: Users,
          },
        ].map(({ title, desc, cta, href, icon: Icon }) => (
          <div
            key={title}
            className="rounded-3xl bg-white border border-[#EBE0D5] p-5 flex flex-col items-center text-center justify-between gap-4 shadow-xs hover:border-[#C8923B]/60 hover:shadow-md transition"
          >
            <div className="space-y-3 flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-[#F5EDE4] text-[#432818] flex items-center justify-center">
                <Icon className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-extrabold text-[#2A1C14]">{title}</h2>
                <p className="text-xs text-[#78665A] leading-relaxed max-w-[190px]">
                  {desc}
                </p>
              </div>
            </div>

            <Link
              href={href}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#432818] hover:bg-[#2F1B10] text-white text-xs font-bold transition shadow-xs"
            >
              <span>{cta}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ))}
      </section>

      {/* Bottom 2-Column Section: Riwayat Absen & Jadwal Kegiatan Hari Ini */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Riwayat Absen */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#EBE0D5] p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[#2A1C14]">
                <History className="w-5 h-5 text-[#432818]" />
                <h2 className="text-base sm:text-lg font-extrabold">
                  {recentHistory.isMine ? "Riwayat Absen Saya" : "Riwayat Absen Terbaru"}
                </h2>
              </div>
              <Link
                href="/rekap"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#5C3A28] hover:text-[#3E2518]"
              >
                <span>Lihat Semua</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {recentHistory.list.length === 0 ? (
              <div className="rounded-2xl bg-[#FAF7F2] border border-[#F0E6DC] p-7 text-center space-y-2">
                <p className="text-sm font-semibold text-[#4A3A30]">
                  Belum ada riwayat absensi tercatat
                </p>
                <Link
                  href="/absen"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#432818] underline"
                >
                  Mulai isi absen sekarang
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#FAF5EF] text-[11px] uppercase tracking-wider text-[#78665A]">
                      <th className="py-2.5 px-3 rounded-l-xl font-bold">Tanggal</th>
                      <th className="py-2.5 px-3 font-bold">
                        {recentHistory.isMine ? "Kategori" : "Anggota"}
                      </th>
                      <th className="py-2.5 px-3 font-bold">Waktu</th>
                      <th className="py-2.5 px-3 rounded-r-xl font-bold">Keterangan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F4ECE3] text-xs sm:text-sm">
                    {recentHistory.list.map((rec) => (
                      <tr key={rec.id} className="hover:bg-[#FAF7F2]/70">
                        <td className="py-3 px-3 font-medium text-[#2A1C14] whitespace-nowrap">
                          {formatDateID(rec.tanggal)}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          {recentHistory.isMine ? (
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#F4ECE3] text-[#432818]">
                              Absen
                            </span>
                          ) : (
                            <span className="font-semibold text-[#2A1C14]">
                              {rec.nama.split(" ")[0]}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-[#5C4638] whitespace-nowrap">
                          {formatTimeWIB(rec.created_at)} WIB
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${statusPill(
                              rec.status
                            )}`}
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            {rec.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right: Jadwal Kegiatan Hari Ini */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-[#EBE0D5] p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-[#2A1C14]">
            <Calendar className="w-5 h-5 text-[#432818]" />
            <h2 className="text-base sm:text-lg font-extrabold">
              Jadwal Kegiatan Hari Ini
            </h2>
          </div>

          <div className="rounded-2xl bg-[#FAF5EF] border border-[#EFE4D8] p-4 sm:p-5 space-y-4">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#432818] text-white text-xs font-bold">
              {todayLongDate}
            </span>

            <div className="space-y-4 relative pl-5 before:content-[''] before:absolute before:left-[6px] before:top-2 before:bottom-2 before:w-[2px] before:bg-[#DFD0C1]">
              {/* Item 1: Rapat / Proker Terdekat */}
              <div className="relative">
                <span className="w-3 h-3 rounded-full bg-[#432818] absolute -left-[19px] top-1 ring-4 ring-[#FAF5EF]" />
                <div className="text-sm font-bold text-[#2A1C14]">
                  {nextRapat
                    ? nextRapat.judul
                    : nextProker
                    ? nextProker.nama_proker
                    : "Belum ada agenda terjadwal"}
                </div>
                <div className="text-xs text-[#6E5647] mt-0.5">
                  {nextRapat
                    ? `${formatDateID(nextRapat.tanggal)} · ${nextRapat.waktu}`
                    : nextProker
                    ? `${formatDateID(nextProker.tanggal)} · ${nextProker.waktu}`
                    : "-"}
                </div>
                <div className="text-xs text-[#8C7667] mt-0.5 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-[#C8923B]" />
                  <span>
                    {nextRapat
                      ? nextRapat.lokasi
                      : nextProker
                      ? nextProker.lokasi
                      : "Padukuhan Tegowanu"}
                  </span>
                </div>
              </div>

              {/* Item 2: Piket Posko Hari Ini */}
              <div className="relative">
                <span className="w-3 h-3 rounded-full bg-[#C8923B] absolute -left-[19px] top-1 ring-4 ring-[#FAF5EF]" />
                <div className="text-sm font-bold text-[#2A1C14]">
                  Piket Posko ({todayDayName})
                </div>
                <div className="text-xs text-[#6E5647] mt-0.5">
                  {todayPiket && todayPiket.anggota_nims.length > 0
                    ? todayPiket.anggota_nims
                        .map(
                          (n) =>
                            TEAM_MEMBERS.find((m) => m.nim === n)?.nama.split(" ")[0] || n
                        )
                        .join(" & ")
                    : "Belum ada petugas"}
                </div>
                <div className="text-xs text-[#8C7667] mt-0.5 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-[#C8923B]" />
                  <span>{todayPiket?.tugas || "Posko PLK Bhūmi Samartha"}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
