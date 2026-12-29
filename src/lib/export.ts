import * as XLSX from "xlsx";
import { type AttendanceRecord, formatTimeWIB } from "./attendance";

function toExportRows(records: AttendanceRecord[]) {
  return records.map((r, index) => ({
    No: index + 1,
    Tanggal: r.tanggal,
    "Jam (WIB)": formatTimeWIB(r.created_at),
    Nama: r.nama,
    NIM: r.nim,
    "Program Studi": r.prodi,
    Sesi: r.sesi,
    Status: r.status,
    Catatan: r.catatan || "-",
    "Bukti Foto": r.foto_url
      ? r.foto_url.startsWith("http")
        ? r.foto_url
        : "Tersimpan (Mode Lokal)"
      : "-",
  }));
}

export function exportToExcel(records: AttendanceRecord[], filenamePrefix = "Rekap_Absensi_PLK") {
  const rows = toExportRows(records);
  const worksheet = XLSX.utils.json_to_sheet(rows);
  worksheet["!cols"] = [
    { wch: 5 },
    { wch: 13 },
    { wch: 11 },
    { wch: 24 },
    { wch: 15 },
    { wch: 28 },
    { wch: 18 },
    { wch: 10 },
    { wch: 30 },
    { wch: 36 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Rekap Absensi");

  const stamp = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(workbook, `${filenamePrefix}_${stamp}.xlsx`);
}

export function exportToCSV(records: AttendanceRecord[], filenamePrefix = "Rekap_Absensi_PLK") {
  const rows = toExportRows(records);
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const csv = XLSX.utils.sheet_to_csv(worksheet);
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const stamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.setAttribute("download", `${filenamePrefix}_${stamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
