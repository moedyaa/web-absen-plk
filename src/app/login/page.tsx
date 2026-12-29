"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Eye, EyeOff, KeyRound, LogIn, User } from "lucide-react";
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
    <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-[#EBE0D5] shadow-xl shadow-[#2B1810]/10 overflow-hidden">
        {/* Top Banner */}
        <div className="relative bg-gradient-to-br from-[#3B2315] via-[#4E2F1E] to-[#6B4226] text-white px-6 py-8 text-center overflow-hidden">
          <div className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 rounded-full bg-white/[0.06]" />
          <div className="pointer-events-none absolute -bottom-12 -left-10 w-32 h-32 rounded-full bg-[#C8923B]/[0.15]" />

          <div className="relative z-10 flex flex-col items-center">
            <div className="w-20 h-20 rounded-2xl bg-white/95 p-2.5 shadow-lg flex items-center justify-center mb-3">
              <img
                src="/logo-bhumisamartha.png"
                alt="Logo PLK Bhūmi Samartha"
                className="w-full h-full object-contain"
              />
            </div>
            <h1 className="text-xl font-extrabold tracking-tight">Tim PLK UNY</h1>
            <p className="text-xs italic text-[#EFE2D5] mt-0.5">
              Tim Bhūmi Samartha · Bersama Hadir, Memberi Manfaat
            </p>
          </div>
        </div>

        {/* Form Login */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-7 space-y-5">
          <div className="text-center space-y-1">
            <h2 className="text-lg font-bold text-[#2A1C14]">Masuk Akun Anggota</h2>
            <p className="text-xs text-[#78665A]">
              Gunakan NIM dan PIN yang telah dibuatkan untuk anggota PLK.
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-2xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-800">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="nim" className="text-xs font-bold text-[#3E2518]">
                NIM Anggota
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#8C7667] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="nim"
                  type="text"
                  inputMode="numeric"
                  value={nim}
                  onChange={(e) => setNim(e.target.value)}
                  placeholder="Contoh: 24051130088"
                  className="w-full rounded-xl border border-[#DFD1C3] bg-[#FAF7F2]/50 pl-10 pr-3.5 py-2.5 text-sm text-[#2A1C14] placeholder:text-[#A38F81] focus:bg-white focus:border-[#653F2A] focus:outline-none focus:ring-2 focus:ring-[#C8923B]/20"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="pin" className="text-xs font-bold text-[#3E2518]">
                PIN (4 Digit Terakhir NIM)
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#8C7667] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="pin"
                  type={showPin ? "text" : "password"}
                  inputMode="numeric"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="Contoh: 0088"
                  className="w-full rounded-xl border border-[#DFD1C3] bg-[#FAF7F2]/50 pl-10 pr-10 py-2.5 text-sm text-[#2A1C14] placeholder:text-[#A38F81] focus:bg-white focus:border-[#653F2A] focus:outline-none focus:ring-2 focus:ring-[#C8923B]/20"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPin((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C7667] hover:text-[#3E2518]"
                  aria-label="Tampilkan atau sembunyikan PIN"
                >
                  {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[#432818] hover:bg-[#2F1B10] text-white text-sm font-bold shadow-md shadow-[#2B1810]/15 transition"
          >
            <LogIn className="w-4 h-4" />
            Masuk
          </button>

          <p className="text-center text-[11px] text-[#8C7667]">
            Akses khusus 10 anggota Tim PLK Bhūmi Samartha · Padukuhan Tegowanu
          </p>
        </form>
      </div>
    </div>
  );
}
