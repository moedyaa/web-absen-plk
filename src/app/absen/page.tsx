"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Camera, Clock, RefreshCw, Users } from "lucide-react";
import { AttendanceForm } from "@/components/AttendanceForm";
import {
  fetchAttendanceRecords,
  formatDateID,
  formatTimeWIB,
  getTodayWIB,
  type AttendanceRecord,
} from "@/lib/attendance";
import { TEAM_MEMBERS } from "@/lib/members";

export default function AbsenPage() {
  const [clock, setClock] = useState("--:--:--");
  const [dateLabel, setDateLabel] = useState("");
  const [allRecords, setAllRecords] = useState<AttendanceRecord[]>([]);
  const [loadingRecords, setLoadingRecords] = useState(true);
  const [selectedTableDate, setSelectedTableDate] = useState<string>(getTodayWIB());

  const loadAllRecords = async () => {
    setLoadingRecords(true);
    const { records } = await fetchAttendanceRecords();
    setAllRecords(records);
    setLoadingRecords(false);
  };

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClock(
        new Intl.DateTimeFormat("id-ID", {
          timeZone: "Asia/Jakarta",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }).format(now)
      );
      setDateLabel(
        new Intl.DateTimeFormat("id-ID", {
          timeZone: "Asia/Jakarta",
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        }).format(now)
      );
    };
    updateClock();
    loadAllRecords();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  const todayStr = getTodayWIB();

  const todayUniqueCount = useMemo(() => {
    return new Set(
      allRecords.filter((r) => r.tanggal === todayStr).map((r) => r.nim)
    ).size;
  }, [allRecords, todayStr]);

  const memberStatuses = useMemo(() => {
    const filteredRecords = allRecords.filter((r) => r.tanggal === selectedTableDate);

    return TEAM_MEMBERS.map((member) => {
      const latest = filteredRecords.find((r) => r.nim === member.nim) || null;
      return {
        member,
        record: latest,
        status: latest ? latest.status : ("Belum Absen" as const),
      };
    });
  }, [allRecords, selectedTableDate]);

  const statusSummary = useMemo(() => {
    return {
      hadir: memberStatuses.filter((m) => m.status === "Hadir").length,
      izin: memberStatuses.filter((m) => m.status === "Izin").length,
      sakit: memberStatuses.filter((m) => m.status === "Sakit").length,
      belum: memberStatuses.filter((m) => m.status === "Belum Absen").length,
    };
  }, [memberStatuses]);

  const statusBadgeClass = (status: string) => {
    if (status === "Hadir")
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    if (status === "Izin")
      return "bg-amber-50 text-amber-800 border-amber-200";
    if (status === "Sakit")
      return "bg-rose-50 text-rose-700 border-rose-200";
    return "bg-[#F4ECE3] text-[#6E5647] border-[#E5D6C7]";
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="rounded-3xl bg-gradient-to-r from-[#3E2518] via-[#4E2F1E] to-[#653F2A] text-white p-5 sm:p-6 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F2D5A7]">
              <Camera className="w-3.5 h-3.5" />
              Absen Harian Tim PLK
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">
              Isi Kehadiran Hari Ini
            </h1>
            <p className="text-[#EDE0D4] text-sm">
              Pilih namamu, tentukan status kehadiran, lalu ambil foto selfie sebagai bukti.
            </p>
          </div>

          <div className="flex gap-3 shrink-0">
            <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-2.5 min-w-[148px]">
              <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#F2D5A7] font-semibold">
                <Clock className="w-3.5 h-3.5" />
                Waktu WIB
              </div>
              <div className="text-xl font-mono font-bold mt-0.5">{clock}</div>
              <div className="text-[11px] text-[#E6D7C8] mt-0.5 flex items-center gap-1">
                <CalendarDays className="w-3 h-3" />
                {dateLabel || "..."}
              </div>
            </div>

            <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-2.5 min-w-[115px] flex flex-col justify-between">
              <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#F2D5A7] font-semibold">
                <Users className="w-3.5 h-3.5" />
                Hari Ini
              </div>
              <div className="text-2xl font-extrabold">
                {todayUniqueCount}
                <span className="text-sm font-semibold text-[#E6D7C8]">
                  {" "}
                  / {TEAM_MEMBERS.length}
                </span>
              </div>
              <div className="text-[11px] text-[#E6D7C8]">sudah absen</div>
            </div>
          </div>
        </div>
      </section>

      {/* Form Absen Harian */}
      <AttendanceForm onSuccess={() => loadAllRecords()} />

      {/* Tabel Status Kehadiran 10 Anggota PLK */}
      <section className="bg-white rounded-3xl border border-[#EBE0D5] shadow-sm overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-[#F4ECE3] space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#3E2518]">
                Status Kehadiran Anggota PLK
              </h2>
              <p className="text-xs sm:text-sm text-[#78665A]">
                Tanggal:{" "}
                <span className="font-semibold text-[#3E2518]">
                  {formatDateID(selectedTableDate)}
                </span>{" "}
                — pantau langsung siapa yang hadir, izin, sakit, atau belum absen.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="date"
                value={selectedTableDate}
                onChange={(e) => setSelectedTableDate(e.target.value || getTodayWIB())}
                className="rounded-xl border border-[#DFD1C3] bg-white px-3 py-2 text-xs sm:text-sm font-medium text-[#3E2518] focus:border-[#653F2A] focus:outline-none"
              />
              {selectedTableDate !== todayStr && (
                <button
                  type="button"
                  onClick={() => setSelectedTableDate(todayStr)}
                  className="px-3 py-2 rounded-xl bg-[#F4ECE3] hover:bg-[#EAE0D5] text-[#3E2518] text-xs font-bold transition"
                >
                  Hari Ini
                </button>
              )}
              <button
                type="button"
                onClick={loadAllRecords}
                className="p-2 rounded-xl border border-[#DFD1C3] hover:bg-[#FAF5EF] text-[#5C4638] transition"
                title="Muat ulang status"
              >
                <RefreshCw className={`w-4 h-4 ${loadingRecords ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>

          {/* Ringkasan Pill */}
          <div className="flex flex-wrap gap-2 text-xs font-bold">
            <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              Hadir: {statusSummary.hadir}
            </span>
            <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
              Izin: {statusSummary.izin}
            </span>
            <span className="px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
              Sakit: {statusSummary.sakit}
            </span>
            <span className="px-3 py-1 rounded-full bg-[#F4ECE3] text-[#6E5647] border border-[#E5D6C7]">
              Belum Absen: {statusSummary.belum}
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAF5EF] border-b border-[#EBE0D5] text-[11px] uppercase tracking-wider text-[#78665A]">
                <th className="py-3 px-4 font-bold w-12">No</th>
                <th className="py-3 px-4 font-bold">Nama & NIM</th>
                <th className="py-3 px-4 font-bold">Prodi</th>
                <th className="py-3 px-4 font-bold">Status</th>
                <th className="py-3 px-4 font-bold">Tanggal & Jam</th>
                <th className="py-3 px-4 font-bold">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4ECE3] text-sm">
              {memberStatuses.map(({ member, record, status }) => (
                <tr
                  key={member.nim}
                  className={`transition ${
                    status === "Belum Absen"
                      ? "bg-[#FAF7F2]/50 hover:bg-[#F4ECE3]/50"
                      : "hover:bg-[#FAF7F2]"
                  }`}
                >
                  <td className="py-3 px-4 font-semibold text-[#8C7667]">{member.no}</td>
                  <td className="py-3 px-4">
                    <div className="font-bold text-[#2A1C14]">{member.nama}</div>
                    <div className="text-xs font-mono text-[#78665A]">{member.nim}</div>
                  </td>
                  <td className="py-3 px-4 text-xs sm:text-sm text-[#4A3A30]">
                    {member.prodi}{" "}
                    <span className="text-[#8C7667] font-medium">({member.fakultas})</span>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${statusBadgeClass(
                        status
                      )}`}
                    >
                      {status}
                    </span>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap text-xs">
                    <div className="font-semibold text-[#2A1C14]">
                      {formatDateID(record ? record.tanggal : selectedTableDate)}
                    </div>
                    {record ? (
                      <div className="text-[#78665A]">
                        {formatTimeWIB(record.created_at)} WIB
                      </div>
                    ) : (
                      <div className="text-[#A38F81]">Belum tercatat</div>
                    )}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#5C4638] max-w-[220px]">
                    {record?.catatan ? record.catatan : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
