"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  MapPin,
  User,
} from "lucide-react";
import {
  authenticateMember,
  getLoggedInMember,
  setLoggedInMember,
} from "@/lib/members";

export default function LoginPage() {
  const router = useRouter();
  const [nim, setNim] = useState("");
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (getLoggedInMember()) {
      router.replace("/");
    }
  }, [router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const res = authenticateMember(nim, pin);
    if (res.error || !res.member) {
      setError(res.error || "Login gagal.");
      return;
    }

    setLoggedInMember(res.member);
    router.replace("/");
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-4xl bg-white rounded-[28px] border border-[#EBE0D5] shadow-2xl shadow-[#2B1810]/10 overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Panel Kiri: Brand Coklat Tua */}
        <div className="md:col-span-5 relative bg-gradient-to-b from-[#432818] via-[#3B2315] to-[#2B1810] text-white p-8 sm:p-10 flex flex-col justify-between overflow-hidden">
          {/* Dekorasi halus */}
          <div className="pointer-events-none absolute -top-16 -left-16 w-48 h-48 rounded-full bg-white/[0.05]" />
          <div className="pointer-events-none absolute -bottom-20 -right-14 w-56 h-56 rounded-full bg-[#C8923B]/[0.14]" />

          <div className="relative z-10 flex flex-col items-center md:items-start text-center md:text-left">
            <div className="w-20 h-20 rounded-2xl bg-white p-2.5 shadow-lg shadow-black/25 flex items-center justify-center mb-6">
              <img
                src="/logo-bhumisamartha.png"
                alt="Logo PLK Bhūmi Samartha"
                className="w-full h-full object-contain"
              />
            </div>

            <div className="space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E8C58E]">
                Portal Resmi Tim
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
                Tim PLK UNY
              </h1>
              <p className="text-sm italic text-[#EFE2D5]">Tim Bhūmi Samartha</p>
            </div>

            <p className="text-xs sm:text-sm text-[#DFCBB8] leading-relaxed mt-5 max-w-xs">
              Bersama Hadir, Memberi Manfaat. Kelola absensi harian, piket posko,
              proker, dan jadwal rapat dalam satu tempat.
            </p>
          </div>

          <div className="relative z-10 mt-8 pt-5 border-t border-white/10 hidden md:flex items-center gap-2 text-xs text-[#E7D5C3]">
            <MapPin className="w-3.5 h-3.5 text-[#E8C58E] shrink-0" />
            <span>Padukuhan Tegowanu · Kaliagung, Kulon Progo</span>
          </div>
        </div>

        {/* Panel Kanan: Form Login Putih Bersih */}
        <div className="md:col-span-7 p-7 sm:p-10 md:p-12 flex flex-col justify-center">
          <div className="max-w-sm w-full mx-auto space-y-7">
            <div className="space-y-1.5">
              <h2 className="text-2xl font-extrabold text-[#2A1C14] tracking-tight">
                Masuk Akun Anggota
              </h2>
              <p className="text-sm text-[#78665A]">
                Silakan login menggunakan NIM dan PIN yang telah disediakan.
              </p>
            </div>

            {error && (
              <div className="flex items-start gap-2.5 rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs sm:text-sm text-rose-800">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <label
                  htmlFor="nim"
                  className="block text-xs font-bold uppercase tracking-wider text-[#5C4638]"
                >
                  Nomor Induk Mahasiswa (NIM)
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#8C7667] absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    id="nim"
                    type="text"
                    inputMode="numeric"
                    autoComplete="username"
                    value={nim}
                    onChange={(e) => setNim(e.target.value)}
                    placeholder="Contoh: 24051130088"
                    className="w-full rounded-2xl border border-[#E2D6C9] bg-[#FAF7F2]/60 pl-11 pr-4 py-3 text-sm text-[#2A1C14] placeholder:text-[#A38F81] focus:bg-white focus:border-[#432818] focus:outline-none focus:ring-4 focus:ring-[#C8923B]/15 transition"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="pin"
                  className="block text-xs font-bold uppercase tracking-wider text-[#5C4638]"
                >
                  PIN Anggota
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#8C7667] absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    id="pin"
                    type={showPin ? "text" : "password"}
                    inputMode="numeric"
                    autoComplete="current-password"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    placeholder="4 digit terakhir NIM"
                    className="w-full rounded-2xl border border-[#E2D6C9] bg-[#FAF7F2]/60 pl-11 pr-11 py-3 text-sm text-[#2A1C14] placeholder:text-[#A38F81] focus:bg-white focus:border-[#432818] focus:outline-none focus:ring-4 focus:ring-[#C8923B]/15 transition"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPin((v) => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-[#8C7667] hover:text-[#3E2518] hover:bg-[#F4ECE3] transition"
                    aria-label="Tampilkan atau sembunyikan PIN"
                  >
                    {showPin ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-[#432818] hover:bg-[#2F1B10] text-white text-sm font-bold shadow-lg shadow-[#2B1810]/15 transition"
              >
                <span>Masuk ke Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="rounded-2xl bg-[#FAF5EF] border border-[#EFE4D8] px-4 py-3 text-xs text-[#6E5647] leading-relaxed">
              <span className="font-bold text-[#3E2518]">Info:</span> PIN default
              menggunakan <span className="font-semibold">4 digit terakhir NIM</span>{" "}
              masing-masing anggota Tim PLK Bhūmi Samartha.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
